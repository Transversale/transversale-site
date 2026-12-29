import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import {
  aboutSchema, eventSchema, homeSchema, newsSchema, projectSchema, settingsSchema,
} from '../src/lib/schemas.ts';
import { activityIcon, FALLBACK_ICON } from '../src/lib/material-icons.ts';
import { projectLinks } from '../src/lib/project-links.ts';
import { isUpcoming, upcoming, todayInBrussels, formatEventDates, splitByTime, pickFeaturedEvent, lastDay } from '../src/lib/events.ts';

const root = new URL('../src/content/', import.meta.url).pathname;
// En test, image() est remplacé par une chaîne dont on vérifie ensuite l'existence sur disque.
const image = () => z.string();

function frontmatter(file) {
  const m = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  assert.ok(m, `${file} : front matter manquant`);
  return { data: parse(m[1]) ?? {}, body: m[2] };
}
function collection(dir, schema) {
  return readdirSync(join(root, dir)).filter((f) => f.endsWith('.md')).map((f) => {
    const file = join(root, dir, f);
    const { data, body } = frontmatter(file);
    return { id: f.replace(/\.md$/, ''), file, body, data: schema.parse(data) };
  });
}
function imagePaths(value, out = []) {
  if (Array.isArray(value)) value.forEach((v) => imagePaths(v, out));
  else if (value && typeof value === 'object') {
    if (typeof value.src === 'string') out.push(value);
    Object.values(value).forEach((v) => imagePaths(v, out));
  }
  return out;
}

const projects = collection('projects', projectSchema(image));
const events = collection('events', eventSchema(image));
const news = collection('news', newsSchema(image));
const settings = settingsSchema(image).parse(JSON.parse(readFileSync(join(root, 'settings/settings.json'), 'utf8')));
const home = homeSchema(image).parse(JSON.parse(readFileSync(join(root, 'home/home.json'), 'utf8')));
const about = aboutSchema(image).parse(JSON.parse(readFileSync(join(root, 'about/about.json'), 'utf8')));

test('les schémas chargent tout le contenu', () => {
  assert.equal(projects.length, 9);
  assert.ok(events.length >= 1);
  assert.ok(news.length >= 1);
  assert.equal(settings.email, 'info@transversale.be');
});

test('les 9 projets actuels, sans Uniforme Polyphonie', () => {
  assert.ok(!projects.some((p) => /uniforme/i.test(p.data.title)));
  assert.equal(new Set(projects.map((p) => p.data.order)).size, 9);
});

test('chaque image existe et a un texte alternatif', () => {
  const all = [projects, events, news].flatMap((c) => c.flatMap((e) => imagePaths(e.data).map((i) => ({ ...i, from: e.file }))));
  all.push(...imagePaths(settings).map((i) => ({ ...i, from: 'settings' })), ...imagePaths(home).map((i) => ({ ...i, from: 'home' })), ...imagePaths(about).map((i) => ({ ...i, from: 'about' })));
  assert.ok(all.length > 10);
  for (const img of all) {
    const base = img.from === 'settings' ? join(root, 'settings') : img.from === 'home' ? join(root, 'home') : img.from === 'about' ? join(root, 'about') : dirname(img.from);
    assert.ok(existsSync(resolve(base, img.src)), `image introuvable : ${img.src} (${img.from})`);
    assert.ok(img.alt && img.alt.length > 5, `alt manquant : ${img.src}`);
  }
});

test("l'accueil montre trois projets au plus, tous différents", () => {
  const ids = home.projects.featured.map((r) => r.id);
  assert.ok(ids.length >= 1 && ids.length <= 3);
  assert.equal(new Set(ids).size, ids.length);
});

test('les références (projet, hero) pointent vers des entrées existantes', () => {
  const projectIds = new Set(projects.map((p) => p.id));
  for (const e of events) if (e.data.project) assert.ok(projectIds.has(e.data.project.id));
  for (const r of home.projects.featured) assert.ok(projectIds.has(r.id), `projet à la une introuvable : ${r.id}`);
  if (home.hero.news) assert.ok(news.some((n) => n.id === home.hero.news.id));
  if (home.hero.event) assert.ok(events.some((e) => e.id === home.hero.event.id));
});

test('le logo de la Ville de Bruxelles est dans les réglages, aucune trace de la FWB', () => {
  const bxl = settings.partners.find((p) => /ville de bruxelles/i.test(p.name));
  assert.ok(bxl?.logo);
  const corpus = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.(md|json)$/.test(d.name))
    .map((d) => readFileSync(join(d.parentPath, d.name), 'utf8')).join('\n');
  assert.doesNotMatch(corpus, /\bFWB\b|Wallonie-Bruxelles/i);
});

test('les 4 gabarits d\'actualité sont représentés', () => {
  assert.deepEqual([...new Set(news.map((n) => n.data.template))].sort(), ['annonce', 'bref', 'galerie', 'recit']);
});

// ---- filtrage des événements passés ----
const d = (s) => new Date(`${s}T00:00:00Z`);
const ev = (title, date, endDate) => ({ data: { title, date: d(date), endDate: endDate && d(endDate) } });
const now = new Date('2026-12-22T10:00:00+01:00');

test('les événements passés sont retirés, les à venir triés', () => {
  const list = [ev('passé', '2026-11-20'), ev('mai', '2027-05-10'), ev('demain', '2026-12-23'), ev('hier', '2026-12-21')];
  assert.deepEqual(upcoming(list, now).map((e) => e.data.title), ['demain', 'mai']);
});

test('un événement du jour ou en cours reste visible jusqu\'à son dernier jour', () => {
  assert.ok(isUpcoming(ev('aujourd\'hui', '2026-12-22').data, now));
  assert.ok(isUpcoming(ev('stage', '2026-12-21', '2026-12-23').data, now));
  assert.ok(!isUpcoming(ev('stage fini', '2026-12-19', '2026-12-21').data, now));
});

test('le « jour » suit le fuseau de Bruxelles', () => {
  assert.equal(todayInBrussels(new Date('2026-12-21T23:30:00Z')), '2026-12-22');
  assert.equal(todayInBrussels(new Date('2026-12-21T12:00:00Z')), '2026-12-21');
});

test('le contenu réel : seuls les événements à venir passent le filtre', () => {
  const real = events.map((e) => ({ data: e.data }));
  const later = new Date('2027-06-15T12:00:00Z');
  assert.equal(upcoming(real, later).length, 0);
  assert.ok(upcoming(real, new Date('2026-12-20T12:00:00Z')).length >= 2);
});

test('dateNote remplace la date quand elle est à confirmer', () => {
  assert.match(formatEventDates({ date: d('2027-05-01'), dateNote: 'mai 2027' }), /mai 2027/);
});

// ---- À propos, pied de page, accueil, projets (audit des textes) ----
test('« Qui sommes-nous ? » : création en 2010, 3 objectifs, 6 activités', () => {
  assert.match(about.intro, /mars 2010/);
  assert.match(about.intro, /collectif d’artistes bruxellois/);
  assert.equal(about.objectives.length, 3);
  assert.equal(about.activities.length, 6);
  assert.doesNotMatch(JSON.stringify(about), /TODO/);
});

test('seule la Ville de Bruxelles est « Avec le soutien de » ; les 4 partenaires ont un logo', () => {
  const support = settings.partners.filter((p) => p.role === 'support');
  assert.deepEqual(support.map((p) => p.name), ['Ville de Bruxelles']);
  const partners = settings.partners.filter((p) => p.role === 'partner');
  assert.deepEqual(
    partners.map((p) => p.name).sort(),
    ['Bibliothèques de Bruxelles', 'GC Nohva', 'La Maison des Pilifs asbl', 'Promenade Verte asbl'],
  );
  for (const p of settings.partners) assert.ok(p.logo, `logo manquant : ${p.name}`);
  assert.ok(!settings.partners.some((p) => /Maison de la Création|ITECO/i.test(p.name)));
});

test("les trois projets de l'accueil ont tous une vraie page détaillée", () => {
  for (const r of home.projects.featured) {
    const p = projects.find((x) => x.id === r.id);
    assert.ok(p.body.trim() && !/\bTODO\b/.test(p.body), `fiche sans texte long : ${r.id}`);
  }
});

test("aucune fiche projet n'est une impasse : un bouton Contact existe toujours", () => {
  for (const p of projects) {
    const links = projectLinks(p.data.links, settings.email);
    assert.ok(links.some((l) => l.url === `mailto:${settings.email}`), `pas de contact : ${p.id}`);
  }
  // un lien Contact déjà saisi n'est pas doublé
  const own = [{ label: 'Contact', url: 'mailto:info@transversale.be' }];
  assert.equal(projectLinks(own, 'info@transversale.be').length, 1);
  assert.equal(projectLinks([], 'info@transversale.be').length, 1);
});

test('les résumés reprennent le sens de transversale.be', () => {
  const summary = (id) => projects.find((p) => p.id === id).data.summary;
  assert.match(summary('caliban-et-la-macrale'), /histoire oubliée de sept femmes accusées de sorcellerie et exécutées au XVIIᵉ siècle dans le village de Jenneret, avant d’être réhabilitées par les habitants au fil du temps/);
  assert.match(summary('caliban-et-la-macrale'), /luttes universelles de résistance et de libération/);
  assert.match(summary('canti-d-acqua'), /où l'eau devient un fil conducteur reliant les cultures, les paysages et les imaginaires/);
  assert.match(summary('lepicerie-musicale'), /Le projet favorise l'inclusion sociale des participant·e·s à une activité culturelle de proximité\./);
  assert.match(summary('ateliers-voix-et-rythmes'), /avec des besoins d'accompagnement renforcés/);
  assert.match(summary('un-dimanche-au-soleil'), /entre habitants du quartier/);
  assert.match(summary('imana'), /valorisation de leurs projets artistiques/);
  assert.match(summary('balade-contes-et-musique'), /en contes et musique ! Organisée .* en passant par/);
});

test('« Caliban et la Macrale » s\'écrit pareil dans le titre et dans le texte', () => {
  const p = projects.find((x) => x.id === 'caliban-et-la-macrale');
  assert.equal(p.data.title, 'Caliban et la Macrale');
  assert.doesNotMatch(p.body, /Caliban et la macrale/);
  assert.match(p.body, /Caliban et la Macrale/);
});

test("aucune phrase inventée sur la fréquence des événements", () => {
  const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(home, /par mois environ/);
});

test('.pages.yml : la page À propos et le rôle des partenaires suivent les schémas', () => {
  const cfg = parse(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'));
  const aboutCfg = cfg.content.find((c) => c.name === 'contenu').items.find((c) => c.name === 'about');
  assert.equal(aboutCfg.path, 'src/content/about/about.json');
  assert.deepEqual(aboutCfg.fields.map((f) => f.name).sort(), Object.keys(aboutSchema(image).shape).sort());
  // La photo et les missions sont facultatives (comme avant, sur l'accueil).
  for (const f of aboutCfg.fields.filter((f) => !['image', 'missions'].includes(f.name))) assert.ok(f.required, `${f.name} doit être obligatoire`);
  const partnersCfg = cfg.content.find((c) => c.name === 'settings').fields.find((f) => f.name === 'partners');
  const role = partnersCfg.fields.find((f) => f.name === 'role');
  assert.deepEqual(role.options.values.map((v) => v.value), ['support', 'partner']);
});

test('PageCMS : un lien, une image ou un bouton vide ({} ou champs vides) vaut « absent »', () => {
  const home = JSON.parse(readFileSync(join(root, 'home/home.json'), 'utf8'));
  for (const link of [{}, { label: '', url: '' }, { label: 'Lire' }, { url: 'https://x.be' }]) {
    const parsed = homeSchema(image).parse({ ...home, hero: { ...home.hero, link } });
    assert.equal(parsed.hero.link, undefined, JSON.stringify(link));
  }
  const hero = homeSchema(image).parse({ ...home, hero: { ...home.hero, image: {}, link: { label: 'Lire', url: '/projets/' } } });
  assert.equal(hero.hero.image, undefined);
  assert.equal(hero.hero.link.url, '/projets/');
  // une adresse invalide reste refusée
  assert.throws(() => homeSchema(image).parse({ ...home, hero: { ...home.hero, link: { label: 'a', url: 'www.x.be' } } }));

  const news = newsSchema(image).parse({ title: 't', date: '2027-01-01', cta: {}, image: {}, gallery: [{}], videos: [{}] });
  assert.equal(news.cta, undefined);
  assert.equal(news.image, undefined);
  assert.deepEqual(news.gallery, []);
  assert.deepEqual(news.videos, []);
  const event = eventSchema(image).parse({ title: 't', date: '2027-01-01', place: 'p', link: {}, image: {} });
  assert.equal(event.link, undefined);
  assert.equal(event.image, undefined);
  const project = projectSchema(image).parse({ title: 't', summary: 's', discipline: 'd', links: [{}, { label: 'a', url: '/x/' }], images: [{}] });
  assert.equal(project.links.length, 1);
  assert.deepEqual(project.images, []);
});

// ---- agenda : à venir / passés, recalculés selon « maintenant » (au build et dans le navigateur) ----
const span = (e) => ({ start: e.start, last: e.last });
const rows = [
  { id: 'vieux', start: '2026-03-01', last: '2026-03-01' },
  { id: 'mai', start: '2027-05-01', last: '2027-05-31' },
  { id: 'stage', start: '2026-12-21', last: '2026-12-23' },
  { id: 'hier', start: '2026-12-21', last: '2026-12-21' },
  { id: 'demain', start: '2026-12-23', last: '2026-12-23' },
];

test('splitByTime : à venir du plus proche au plus lointain, passés du plus récent au plus ancien', () => {
  const r = splitByTime(rows, span, now); // 22 décembre 2026
  assert.deepEqual(r.upcoming.map((e) => e.id), ['stage', 'demain', 'mai']);
  assert.deepEqual(r.past.map((e) => e.id), ['hier', 'vieux']);
});

test('splitByTime ne retire jamais rien : tout événement est dans à venir ou passés', () => {
  for (const t of ['2026-01-01T12:00:00Z', '2026-12-22T10:00:00+01:00', '2027-06-01T12:00:00Z', '2030-01-01T00:00:00Z']) {
    const r = splitByTime(rows, span, new Date(t));
    assert.equal(r.upcoming.length + r.past.length, rows.length);
    assert.deepEqual([...r.upcoming, ...r.past].map((e) => e.id).sort(), rows.map((e) => e.id).sort());
  }
});

test('splitByTime : un événement bascule dans « passés » le lendemain de son dernier jour (fuseau de Bruxelles)', () => {
  const one = [{ id: 'stage', start: '2026-12-21', last: '2026-12-23' }];
  assert.equal(splitByTime(one, span, new Date('2026-12-23T23:30:00Z')).upcoming.length, 0); // 00h30 le 24 à Bruxelles : passé
  assert.equal(splitByTime(one, span, new Date('2026-12-23T22:30:00Z')).upcoming.length, 1); // 23h30 le 23 : encore à venir
  assert.equal(splitByTime(one, span, new Date('2026-12-23T12:00:00Z')).past.length, 0);
});

test('lastDay : endDate sinon date', () => {
  assert.equal(lastDay({ date: d('2026-12-21'), endDate: d('2026-12-23') }), '2026-12-23');
  assert.equal(lastDay({ date: d('2026-12-21') }), '2026-12-21');
});

// ---- accueil : « à la une » événementiel ----
const cands = [
  { id: 'stage', start: '2026-12-21', last: '2026-12-23', featured: false },
  { id: 'avril', start: '2027-04-10', last: '2027-04-10', featured: false },
  { id: 'mai', start: '2027-05-01', last: '2027-05-31', featured: true },
];

test('à la une : l\'événement choisi reste tant qu\'il n\'est pas passé', () => {
  assert.equal(pickFeaturedEvent('stage', cands, now), 'stage');
  assert.equal(pickFeaturedEvent('avril', cands, now), 'avril');
});

test('à la une : un événement choisi passé laisse la place au prochain « à la une », sinon au prochain à venir', () => {
  const after = new Date('2026-12-29T12:00:00Z');
  assert.equal(pickFeaturedEvent('stage', cands, after), 'mai');
  const noFeatured = cands.map((c) => ({ ...c, featured: false }));
  assert.equal(pickFeaturedEvent('stage', noFeatured, after), 'avril');
  assert.equal(pickFeaturedEvent(undefined, noFeatured, after), 'avril');
});

test('à la une : plus aucun événement à venir, le bloc est masqué (null)', () => {
  assert.equal(pickFeaturedEvent('mai', cands, new Date('2027-06-01T12:00:00Z')), null);
  assert.equal(pickFeaturedEvent('x', [], now), null);
});

test('activités : chaque icône du contenu existe dans la police, et .pages.yml est un champ texte qui renvoie au catalogue Google', () => {
  for (const a of about.activities) assert.equal(activityIcon(a.icon), a.icon, `icône inconnue de la police : ${a.icon}`);
  const cfg = parse(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'));
  const aboutCfg = cfg.content.find((c) => c.name === 'contenu').items.find((c) => c.name === 'about');
  const field = aboutCfg.fields.find((f) => f.name === 'activities').fields.find((f) => f.name === 'icon');
  assert.equal(field.type, 'string');
  assert.ok(!field.required);
  assert.match(field.description, /https:\/\/fonts\.google\.com\/icons/);
  assert.match(field.description, /music_note/);
});

test('icônes : police auto-hébergée, @font-face présent, plus de page ni de SVG sur mesure', () => {
  const css = readFileSync(new URL('../src/styles/fonts.css', import.meta.url), 'utf8');
  assert.match(css, /font-family: 'Material Symbols Outlined'/);
  const file = css.match(/url\('\/(fonts\/material-symbols-outlined[^']+)'\)/)[1];
  assert.ok(existsSync(new URL(`../public/${file}`, import.meta.url)), `police manquante : ${file}`);
  assert.ok(existsSync(new URL('../public/fonts/LICENSE-material-symbols.txt', import.meta.url)));
  assert.ok(!existsSync(new URL('../src/pages/reference-icones', import.meta.url)));
  assert.doesNotMatch(readFileSync(new URL('../src/components/ActivityIcon.astro', import.meta.url), 'utf8'), /<svg/);
});

test('icônes : nom vide, inconnu ou mal tapé → icône générique ; casse, espaces et tirets tolérés', () => {
  const base = JSON.parse(readFileSync(join(root, 'about/about.json'), 'utf8'));
  const parsed = aboutSchema(image).parse({ ...base, activities: ['Un texte', { text: 'Deux', icon: '' }, { text: 'Trois', icon: 'groups' }] });
  assert.deepEqual(parsed.activities, [{ text: 'Un texte' }, { text: 'Deux', icon: undefined }, { text: 'Trois', icon: 'groups' }]);
  assert.equal(activityIcon(undefined), FALLBACK_ICON);
  assert.equal(activityIcon(''), FALLBACK_ICON);
  assert.equal(activityIcon('mussique'), FALLBACK_ICON);
  assert.equal(activityIcon('<script>'), FALLBACK_ICON);
  assert.equal(activityIcon('groups'), 'groups');
  assert.equal(activityIcon(' Music_Note '), 'music_note');
  assert.equal(activityIcon('theater comedy'), 'theater_comedy');
  assert.equal(activityIcon('theater-comedy'), 'theater_comedy');
  assert.equal(activityIcon(FALLBACK_ICON), FALLBACK_ICON);
});

test("l'appel à l'action de l'accueil est éditable (.pages.yml) et retombe sur les textes d'origine", () => {
  const cfg = parse(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'));
  const homeCfg = cfg.content.find((c) => c.name === 'contenu').items.find((c) => c.name === 'home');
  const closing = homeCfg.fields.find((f) => f.name === 'closing');
  assert.deepEqual(closing.fields.map((f) => f.name), ['title', 'lead', 'link']);
  assert.equal(closing.fields.find((f) => f.name === 'link').component, 'link');
  assert.equal(home.closing.title, 'Programmer nos projets');
  assert.equal(home.closing.link.url, 'mailto:info@transversale.be');
  const raw = JSON.parse(readFileSync(join(root, 'home/home.json'), 'utf8'));
  for (const closingRaw of [undefined, {}, { title: '', lead: ' ', link: {} }]) {
    const c = homeSchema(image).parse({ ...raw, closing: closingRaw }).closing;
    assert.equal(c.title, 'Programmer nos projets');
    assert.match(c.lead, /^Fanfare de rue/);
    assert.equal(c.link, undefined);
  }
  const c = homeSchema(image).parse({ ...raw, closing: { title: 'T', link: { label: 'Go', url: 'https://x.be' } } }).closing;
  assert.equal(c.title, 'T');
  assert.equal(c.link.url, 'https://x.be');
  assert.throws(() => homeSchema(image).parse({ ...raw, closing: { link: { label: 'a', url: 'www.x.be' } } }));
});

test('.pages.yml : la photo et le lien d’un événement sont facultatifs jusque dans leurs sous-champs', () => {
  const cfg = parse(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'));
  const eventsCfg = cfg.content.flatMap((c) => c.items ?? [c]).find((c) => c.name === 'events');
  for (const name of ['image', 'link']) {
    const field = eventsCfg.fields.find((f) => f.name === name);
    assert.ok(field, name);
    assert.ok(!field.required, `${name} ne doit pas être obligatoire`);
    assert.ok(!field.component, `${name} : un composant partagé rendrait ses sous-champs obligatoires`);
    for (const sub of field.fields) assert.ok(!sub.required, `${name}.${sub.name} ne doit pas être obligatoire`);
  }
  // sans fichier, la photo est absente ; avec un fichier, la description reste obligatoire
  const base = { title: 't', date: '2027-01-01', place: 'p' };
  const parsed = eventSchema(image).parse({ ...base, image: { src: '', alt: '', caption: '' }, link: { label: '', url: '' } });
  assert.equal(parsed.image, undefined);
  assert.equal(parsed.link, undefined);
  assert.equal(eventSchema(image).parse(base).link, undefined);
});

test('.pages.yml : la photo principale d’une actualité est facultative jusque dans ses sous-champs', () => {
  const cfg = parse(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'));
  const newsCfg = cfg.content.flatMap((c) => c.items ?? [c]).find((c) => c.name === 'news' && c.type === 'collection');
  const field = newsCfg.fields.find((f) => f.name === 'image');
  assert.ok(!field.required && !field.component, 'image : ni obligatoire ni composant partagé');
  for (const sub of field.fields) assert.ok(!sub.required, `image.${sub.name} ne doit pas être obligatoire`);
  // une actualité enregistrée sans photo (champ absent ou vide) est valide, quelle que soit la mise en page
  for (const template of ['annonce', 'recit', 'galerie', 'bref']) {
    for (const img of [undefined, {}, { src: '', alt: '', caption: '' }]) {
      const parsed = newsSchema(image).parse({ title: 't', date: '2027-01-01', template, image: img });
      assert.equal(parsed.image, undefined, `${template} ${JSON.stringify(img)}`);
    }
  }
  // avec un fichier, la description reste obligatoire
  assert.throws(() => newsSchema(image).parse({ title: 't', date: '2027-01-01', image: { src: 'x.jpg', alt: '' } }));
});
