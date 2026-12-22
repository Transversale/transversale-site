// Images de partage (Open Graph / X) : une carte JPEG 1200×630 par page, générée au build à partir des photos du contenu.
// Facebook, LinkedIn, WhatsApp, X, Slack, Signal et iMessage lisent tous le JPEG ; le WebP et le SVG sont refusés par certains.
// Tout vient des collections : un projet ajouté dans Pages CMS avec une photo obtient sa carte sans autre étape.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import type { ImageMetadata } from 'astro';
import defaultCard from '../assets/brand/og-default.jpg';
import { getHome, getNews, getProjects } from './content.ts';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
/** En dessous, une photo agrandie à 1200 px serait floue : on prend la carte par défaut. */
const MIN_SOURCE_WIDTH = 600;
/** À changer si le rendu change : le nom des fichiers change, donc les caches des réseaux sociaux se renouvellent. */
const RENDER_VERSION = '1';

type Picture = { src: ImageMetadata; alt: string };

export interface OgTarget {
  /** Clé de la page : « default », « home », « agenda », « projets », « actualites », « a-propos », « projets/<slug> ». */
  key: string;
  /** Chemin public du JPEG, avec une empreinte du contenu (ex. /og/projets/imana-1a2b3c4d.jpg). */
  path: string;
  alt: string;
  /** Photos d'origine : une seule = plein cadre, trois = triptyque (page « Projets »). */
  sources: Picture[];
}

export const DEFAULT_ALT =
  'Transversale : « Créer, transmettre, accompagner », projets musicaux et artistiques à Neder-over-Heembeek, Bruxelles.';

/** Photo exploitable : présente et assez grande. */
const usable = (p?: Picture | null): p is Picture => Boolean(p && p.src.width >= MIN_SOURCE_WIDTH);

function sourcePath(img: ImageMetadata): string {
  const fsPath = (img as ImageMetadata & { fsPath?: string }).fsPath;
  if (!fsPath) throw new Error(`og : chemin du fichier introuvable pour ${img.src}`);
  return fsPath.split('?')[0];
}

async function digest(sources: Picture[]): Promise<string> {
  const hash = createHash('sha1').update(RENDER_VERSION);
  for (const s of sources) hash.update(await readFile(sourcePath(s.src)));
  return hash.digest('hex').slice(0, 8);
}

let cache: Promise<Map<string, OgTarget>> | undefined;

/** Toutes les cartes à produire, par clé de page. */
export function getOgTargets(): Promise<Map<string, OgTarget>> {
  cache ??= buildTargets();
  return cache;
}

async function buildTargets(): Promise<Map<string, OgTarget>> {
  const [home, projects, news] = await Promise.all([getHome(), getProjects(), getNews()]);
  const fallback: Picture = { src: defaultCard, alt: DEFAULT_ALT };
  const one = (...candidates: (Picture | undefined)[]): { sources: Picture[]; alt: string } => {
    const pic = candidates.find(usable) ?? fallback;
    return { sources: [pic], alt: pic.alt };
  };

  const featured = home.projects.featured
    .map((r) => projects.find((p) => p.id === r.id)?.data.images[0])
    .filter(usable);
  const latestNews = news.map((n) => n.data.image ?? n.data.gallery[0]).find(usable);

  const defs: [string, { sources: Picture[]; alt: string }][] = [
    ['default', one()],
    ['home', one(home.hero.image)],
    ['agenda', one(home.agenda.image)],
    ['actualites', one(latestNews)],
    ['a-propos', one(home.intro.image)],
    // « Projets » : le triptyque des trois projets mis en avant sur l'accueil (sinon une seule photo, sinon la carte par défaut).
    ['projets', featured.length >= 3
      ? { sources: featured.slice(0, 3), alt: `Photos de projets de Transversale : ${featured.slice(0, 3).map((p) => p.alt.replace(/\.$/, '')).join(' ; ')}.` }
      : one(...featured)],
    ...projects.map((p): [string, { sources: Picture[]; alt: string }] => [`projets/${p.id}`, one(...p.data.images)]),
  ];

  const targets = new Map<string, OgTarget>();
  for (const [key, { sources, alt }] of defs) {
    const hash = await digest(sources);
    targets.set(key, { key, alt, sources, path: `/og/${key}-${hash}.jpg` });
  }
  return targets;
}

/** Carte d'une page ; la carte par défaut si la clé est inconnue. */
export async function getOg(key: string): Promise<OgTarget> {
  const all = await getOgTargets();
  return all.get(key) ?? all.get('default')!;
}

async function cover(img: ImageMetadata, width: number, height: number): Promise<Buffer> {
  return sharp(await readFile(sourcePath(img)))
    .rotate()
    .resize({ width, height, fit: 'cover', position: 'attention' })
    .toBuffer();
}

/** Produit le JPEG 1200×630 (≤ ~200 Ko) d'une carte. */
export async function renderOg(target: OgTarget): Promise<Buffer> {
  let base: sharp.Sharp;
  if (target.sources.length === 1) {
    base = sharp(await cover(target.sources[0].src, OG_WIDTH, OG_HEIGHT));
  } else {
    const w = OG_WIDTH / target.sources.length;
    const panels = await Promise.all(target.sources.map((s) => cover(s.src, w, OG_HEIGHT)));
    base = sharp({ create: { width: OG_WIDTH, height: OG_HEIGHT, channels: 3, background: '#ffffff' } })
      .composite(panels.map((input, i) => ({ input, left: i * w, top: 0 })));
  }
  return base.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}
