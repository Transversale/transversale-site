// Images de partage (Open Graph / X) : une carte JPEG 1200×630 par page, générée au build à partir des photos du contenu.
// Facebook, LinkedIn, WhatsApp, X, Slack, Signal et iMessage lisent tous le JPEG ; le WebP et le SVG sont refusés par certains.
// Tout vient des collections : un projet ajouté dans Pages CMS avec une photo obtient sa carte sans autre étape.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import type { ImageMetadata } from 'astro';
import defaultCard from '../assets/brand/og-default.jpg';
import { getAbout, getHome, getNews, getProjects } from './content.ts';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
/** En dessous, une photo agrandie à 1200 px serait floue : on prend la carte par défaut. */
const MIN_SOURCE_WIDTH = 600;
/** À changer si le rendu change : le nom des fichiers change, donc les caches des réseaux sociaux se renouvellent. */
const RENDER_VERSION = '2';

type Picture = { src: ImageMetadata; alt: string };

export interface OgTarget {
  /** Clé de la page : « default », « home », « agenda », « projets », « actualites », « a-propos », « projets/<slug> ». */
  key: string;
  /** Chemin public du JPEG, avec une empreinte du contenu (ex. /og/projets/imana-1a2b3c4d.jpg). */
  path: string;
  alt: string;
  /** Photos d'origine : une seule = plein cadre, trois = triptyque (page « Projets »). */
  sources: Picture[];
  /** Photos : traitement duotone Prune/Vermillon du kit. La carte de marque, déjà aux couleurs du kit, reste telle quelle. */
  duotone: boolean;
}

// Duotone Prune/Vermillon : la même formule que le filtre SVG #duo-transversale de Base.astro (kit « Le Trait »).
// Niveaux de gris (0,33 R + 0,59 V + 0,11 B), puis table à trois points par canal : ombres → prune, milieu → vermillon, lumières → crème.
const DUO_LUMA = [0.33, 0.59, 0.11] as const;
const DUO_TABLE = [
  [0.29, 0.91, 1.0],
  [0.071, 0.212, 0.902],
  [0.188, 0.122, 0.835],
] as const;

function duotoneLut(channel: number): Uint8Array {
  const [a, b, c] = DUO_TABLE[channel];
  return Uint8Array.from({ length: 256 }, (_, i) => {
    const t = i / 255;
    const v = t < 0.5 ? a + (b - a) * (t / 0.5) : b + (c - b) * ((t - 0.5) / 0.5);
    return Math.round(v * 255);
  });
}
const DUO_LUTS = [0, 1, 2].map(duotoneLut);

/** Applique le duotone à une image RGB brute (3 canaux). */
function applyDuotone(rgb: Buffer): Buffer {
  const out = Buffer.allocUnsafe(rgb.length);
  for (let i = 0; i < rgb.length; i += 3) {
    const y = Math.min(255, Math.round(rgb[i] * DUO_LUMA[0] + rgb[i + 1] * DUO_LUMA[1] + rgb[i + 2] * DUO_LUMA[2]));
    out[i] = DUO_LUTS[0][y];
    out[i + 1] = DUO_LUTS[1][y];
    out[i + 2] = DUO_LUTS[2][y];
  }
  return out;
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
  const [home, about, projects, news] = await Promise.all([getHome(), getAbout(), getProjects(), getNews()]);
  const fallback: Picture = { src: defaultCard, alt: DEFAULT_ALT };
  type Def = { sources: Picture[]; alt: string; duotone: boolean };
  const one = (...candidates: (Picture | undefined)[]): Def => {
    const photo = candidates.find(usable);
    const pic = photo ?? fallback;
    return { sources: [pic], alt: pic.alt, duotone: Boolean(photo) };
  };

  const featured = home.projects.featured
    .map((r) => projects.find((p) => p.id === r.id)?.data.images[0])
    .filter(usable);
  const latestNews = news.map((n) => n.data.image ?? n.data.gallery[0]).find(usable);

  const defs: [string, Def][] = [
    ['default', one()],
    ['home', one(home.hero.image)],
    ['agenda', one(home.agenda.image)],
    ['actualites', one(latestNews)],
    ['a-propos', one(about.image)],
    // « Projets » : le triptyque des trois projets mis en avant sur l'accueil (sinon une seule photo, sinon la carte par défaut).
    ['projets', featured.length >= 3
      ? { sources: featured.slice(0, 3), alt: `Photos de projets de Transversale : ${featured.slice(0, 3).map((p) => p.alt.replace(/\.$/, '')).join(' ; ')}.`, duotone: true }
      : one(...featured)],
    ...projects.map((p): [string, Def] => [`projets/${p.id}`, one(...p.data.images)]),
  ];

  const targets = new Map<string, OgTarget>();
  for (const [key, { sources, alt, duotone }] of defs) {
    const hash = await digest(sources);
    targets.set(key, { key, alt, sources, duotone, path: `/og/${key}-${hash}.jpg` });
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
  if (target.duotone) {
    const { data, info } = await base.removeAlpha().raw().toBuffer({ resolveWithObject: true });
    base = sharp(applyDuotone(data), { raw: { width: info.width, height: info.height, channels: 3 } });
  }
  return base.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}
