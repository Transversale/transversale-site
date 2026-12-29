// SEO et partage : vérifie le build réel (dist/). Le build est relancé ici pour que `npm test` soit autonome
// (le workflow de déploiement lance les tests avant `npm run build`).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import sharp from 'sharp';
import { metaDescription } from '../src/lib/seo.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const MAX_BYTES = 5 * 1024 * 1024;

const decode = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function htmlFiles(dir = dist) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === 'og' || e.name === '_astro' ? [] : htmlFiles(join(dir, e.name))) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);
}

/** Lit les balises du <head> utiles au SEO. */
function readPage(file) {
  const html = readFileSync(file, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const meta = {};
  for (const m of head.matchAll(/<meta\s+([^>]*?)\/?>/g)) {
    const attrs = Object.fromEntries([...m[1].matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [a[1], decode(a[2])]));
    const key = attrs.property ?? attrs.name;
    if (key) meta[key] = attrs.content;
  }
  const canonical = head.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const title = decode(head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const lang = html.match(/<html[^>]*\slang="([^"]*)"/)?.[1];
  const jsonld = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const path = '/' + file.slice(dist.length + 1).replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  return { file, path, html, meta, canonical, title, lang, jsonld };
}

let pages;
let indexable;
const NOINDEX = ['/404', '/reference-icones/'];
let byPath;
before(() => {
  const build = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], { cwd: root, encoding: 'utf8' });
  assert.equal(build.status, 0, `astro build a échoué :\n${build.stdout}\n${build.stderr}`);
  pages = htmlFiles().map(readPage);
  // Hors indexation voulue : la 404 et la page de référence des icônes (lien depuis Pages CMS seulement).
  indexable = pages.filter((p) => !NOINDEX.includes(p.path));
  byPath = Object.fromEntries(pages.map((p) => [p.path, p]));
});

const originOf = () => new URL(byPath['/'].canonical).origin;
const fileOf = (url) => join(dist, decodeURIComponent(new URL(url).pathname));

test('toutes les pages attendues sont construites (accueil, listes, 9 fiches projets)', () => {
  const expected = ['/', '/agenda/', '/projets/', '/actualites/', '/a-propos/', '/404'];
  for (const p of expected) assert.ok(byPath[p], `page manquante : ${p}`);
  assert.equal(indexable.filter((p) => p.path.startsWith('/projets/') && p.path !== '/projets/').length, 9);
});

test('chaque page : langue, titre, description et lien canonique absolu', () => {
  const origin = originOf();
  assert.match(origin, /^https:\/\//);
  for (const p of indexable) {
    assert.equal(p.lang, 'fr-BE', `${p.path} : lang`);
    assert.ok(p.title.length >= 10 && p.title.length <= 70, `${p.path} : titre de ${p.title.length} caractères (« ${p.title} »)`);
    const d = p.meta.description;
    assert.ok(d && d.length >= 40 && d.length <= 160, `${p.path} : description de ${d?.length} caractères`);
    assert.equal(p.canonical, new URL(p.path, origin).href, `${p.path} : canonique`);
  }
});

test('titres et descriptions sont uniques d’une page à l’autre', () => {
  for (const field of ['title', 'description']) {
    const seen = new Map();
    for (const p of indexable) {
      const v = field === 'title' ? p.title : p.meta.description;
      assert.ok(!seen.has(v), `${field} identique sur ${seen.get(v)} et ${p.path} : « ${v} »`);
      seen.set(v, p.path);
    }
  }
});

test('chaque page : Open Graph et X complets, cohérents avec le titre et la description', () => {
  const origin = originOf();
  for (const p of indexable) {
    const m = p.meta;
    assert.equal(m['og:type'], 'website', `${p.path} og:type`);
    assert.equal(m['og:site_name'], 'Transversale', `${p.path} og:site_name`);
    assert.equal(m['og:locale'], 'fr_BE', `${p.path} og:locale`);
    assert.equal(m['og:title'], p.title, `${p.path} og:title`);
    assert.equal(m['og:description'], m.description, `${p.path} og:description`);
    assert.equal(m['og:url'], p.canonical, `${p.path} og:url`);
    assert.match(m['og:image'], /^https:\/\//, `${p.path} og:image doit être absolue`);
    assert.equal(new URL(m['og:image']).origin, origin, `${p.path} og:image : autre domaine que le site`);
    assert.match(new URL(m['og:image']).pathname, /\.jpg$/, `${p.path} og:image doit être un JPEG`);
    assert.equal(m['og:image:type'], 'image/jpeg', `${p.path} og:image:type`);
    assert.equal(m['og:image:width'], '1200', `${p.path} og:image:width`);
    assert.equal(m['og:image:height'], '630', `${p.path} og:image:height`);
    assert.ok(m['og:image:alt'] && m['og:image:alt'].length > 10, `${p.path} og:image:alt`);
    assert.equal(m['twitter:card'], 'summary_large_image', `${p.path} twitter:card`);
    assert.equal(m['twitter:title'], m['og:title'], `${p.path} twitter:title`);
    assert.equal(m['twitter:description'], m['og:description'], `${p.path} twitter:description`);
    assert.equal(m['twitter:image'], m['og:image'], `${p.path} twitter:image`);
    assert.equal(m['twitter:image:alt'], m['og:image:alt'], `${p.path} twitter:image:alt`);
  }
});

test('chaque og:image existe dans dist/ : vrai JPEG 1200×630, moins de 5 Mo', async () => {
  const urls = new Set(indexable.map((p) => p.meta['og:image']));
  assert.ok(urls.size >= 8, `seulement ${urls.size} images de partage distinctes`);
  for (const url of urls) {
    const file = fileOf(url);
    assert.ok(existsSync(file), `fichier manquant dans dist/ : ${url}`);
    const bytes = readFileSync(file);
    assert.ok(bytes.length < MAX_BYTES, `${url} : ${bytes.length} octets (max 5 Mo)`);
    assert.ok(bytes.length < 500 * 1024, `${url} : ${bytes.length} octets (visé : moins de 500 Ko)`);
    assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], `${url} : signature JPEG absente`);
    const info = await sharp(bytes).metadata();
    assert.equal(info.format, 'jpeg', url);
    assert.equal(`${info.width}×${info.height}`, '1200×630', url);
  }
});

test('l’aperçu de partage change selon la page (image, titre, description, texte alternatif)', () => {
  const sample = ['/', '/agenda/', '/projets/', '/a-propos/', '/projets/potlatch-orchestra/', '/projets/canti-d-acqua/', '/projets/caliban-et-la-macrale/'];
  for (const key of ['og:image', 'og:title', 'og:description', 'og:image:alt']) {
    const values = sample.map((path) => byPath[path].meta[key]);
    assert.equal(new Set(values).size, sample.length, `${key} identique sur plusieurs pages : ${values.join(' | ')}`);
  }
});

test('les cartes photo sont en duotone Prune/Vermillon du kit ; la carte de marque reste inchangée', async () => {
  const brand = byPath['/projets/imana/'].meta['og:image'];
  for (const path of ['/', '/agenda/', '/projets/', '/a-propos/', '/projets/potlatch-orchestra/', '/projets/caliban-et-la-macrale/']) {
    const url = byPath[path].meta['og:image'];
    assert.notEqual(url, brand, `${path} : une photo était attendue`);
    const { channels } = await sharp(readFileSync(fileOf(url))).stats();
    const [r, g, b] = channels.map((c) => c.mean);
    // Duotone : chaque pixel est sur la rampe prune → vermillon → crème, donc le rouge domine ; et l'image n'est pas bouchée.
    assert.ok(r > g * 1.5 && r > b * 1.5, `${path} : rampe Prune/Vermillon non respectée (R${r | 0} V${g | 0} B${b | 0})`);
    assert.ok(r > 110, `${path} : carte trop sombre (R moyen ${r | 0})`);
  }
  const info = await sharp(readFileSync(fileOf(brand))).stats();
  assert.ok(info.channels[1].mean < 60, 'la carte de marque doit rester prune');
});

test('fiche projet : titre, résumé, photo et texte alternatif viennent du contenu', () => {
  const dir = join(root, 'src/content/projects');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const data = parse(readFileSync(join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/)[1]);
    const slug = f.replace(/\.md$/, '');
    const page = byPath[`/projets/${slug}/`];
    assert.ok(page, `fiche manquante : ${slug}`);
    assert.equal(page.meta['og:title'], `${data.title} · Transversale`);
    assert.ok(page.meta['og:description'].startsWith(metaDescription(data.summary).replace(/…$/, '')), `${slug} : og:description ≠ résumé`);
    const own = page.meta['og:image'].includes(`/og/projets/${slug}-`);
    const fallback = page.meta['og:image'].includes('/og/projets/') && page.meta['og:image:alt'].startsWith('Transversale : «');
    assert.ok(own, `${slug} : og:image attendue /og/projets/${slug}-…`);
    // Sans photo exploitable (absente ou trop petite), la carte de marque prend le relais ; sinon l'alt est celui de la photo.
    const alt = data.images?.[0]?.alt;
    assert.ok(page.meta['og:image:alt'] === alt || fallback, `${slug} : og:image:alt ni l'alt de la photo, ni celui de la carte de marque`);
  }
});

test('un projet sans photo exploitable retombe sur la carte de marque (ex. IMANA, Ateliers Voix et Rythmes)', async () => {
  const brand = readFileSync(fileOf(byPath['/projets/imana/'].meta['og:image']));
  for (const slug of ['imana', 'ateliers-voix-et-rythmes']) {
    const bytes = readFileSync(fileOf(byPath[`/projets/${slug}/`].meta['og:image']));
    assert.ok(bytes.equals(brand), `${slug} : la carte par défaut est attendue`);
  }
  assert.match(byPath['/projets/imana/'].meta['og:image:alt'], /^Transversale : «/);
});

test('la page 404 n’est pas indexée et n’a pas de lien canonique', () => {
  const p = byPath['/404'];
  assert.match(p.meta.robots, /noindex/);
  assert.equal(p.canonical, undefined);
});

test('la page de référence des icônes est construite, non indexée, hors sitemap', () => {
  const p = byPath['/reference-icones/'];
  assert.ok(p, 'page manquante : /reference-icones/');
  assert.match(p.meta.robots, /noindex/);
  assert.equal(p.canonical, undefined);
  assert.doesNotMatch(readFileSync(join(dist, 'sitemap.xml'), 'utf8'), /reference-icones/);
  const html = readFileSync(join(dist, 'reference-icones', 'index.html'), 'utf8');
  for (const slug of ['creation', 'mediation', 'ateliers', 'evenements', 'gestion', 'expertise']) assert.match(html, new RegExp(`<code[^>]*>${slug}</code>`));
  assert.equal((html.match(/class="ap-icon"/g) ?? []).length, 6);
});

test('les autres pages restent indexables (pas de noindex)', () => {
  for (const p of indexable) assert.equal(p.meta.robots, undefined, `${p.path} : balise robots inattendue`);
});

test('sitemap.xml liste toutes les pages indexables, robots.txt le déclare', () => {
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual([...locs].sort(), indexable.map((p) => p.canonical).sort());
  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
  assert.match(robots, /^User-agent: \*\nAllow: \/\n/m);
  assert.ok(robots.includes(`Sitemap: ${originOf()}/sitemap.xml`), 'robots.txt : Sitemap absent ou sur un autre domaine');
  assert.ok(!/Disallow:\s*\/\s*$/m.test(robots), 'robots.txt ne doit pas bloquer le site (ni les robots des réseaux sociaux)');
});

test('données structurées : association valide, sur le même domaine', () => {
  for (const p of indexable) {
    const org = p.jsonld.find((j) => j['@type'] === 'NGO');
    assert.ok(org, `${p.path} : JSON-LD de l'association absent`);
    assert.equal(org.url, `${originOf()}/`);
    assert.equal(org.name, 'Transversale');
    assert.ok(!JSON.stringify(p.jsonld).match(/HowTo|FAQPage/), `${p.path} : HowTo / FAQPage interdits`);
  }
});

test('icônes : favicon SVG, apple-touch-icon PNG, theme-color', async () => {
  for (const p of indexable) {
    assert.match(p.html, /<link rel="icon" href="\/favicon\.svg"/);
    assert.match(p.html, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
    assert.match(p.meta['theme-color'], /^#[0-9a-f]{6}$/i);
  }
  const icon = await sharp(readFileSync(join(dist, 'apple-touch-icon.png'))).metadata();
  assert.equal(`${icon.format} ${icon.width}×${icon.height}`, 'png 180×180');
  assert.ok(statSync(join(dist, 'favicon.svg')).size > 0);
});

test('metaDescription : coupe à la phrase, puis au mot, sans rien ajouter', () => {
  assert.equal(metaDescription('Court texte.'), 'Court texte.');
  const long = 'Ateliers mensuels organisés dans le cadre du « Club des loisirs » de la Maison des Pilifs asbl. Destinés à des adultes en situation de handicap pour briser l\'isolement.';
  assert.equal(metaDescription(long), 'Ateliers mensuels organisés dans le cadre du « Club des loisirs » de la Maison des Pilifs asbl.');
  const oneSentence = 'Mot '.repeat(60).trim();
  const cut = metaDescription(oneSentence);
  assert.ok(cut.length <= 160 && cut.endsWith('…') && !cut.endsWith(' …'));
  assert.equal(metaDescription('  espaces \n  multiples  '), 'espaces multiples');
});
