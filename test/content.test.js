import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import {
  eventSchema, homeSchema, newsSchema, projectSchema, settingsSchema,
} from '../src/lib/schemas.ts';
import { isUpcoming, upcoming, todayInBrussels, formatEventDates } from '../src/lib/events.ts';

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
  all.push(...imagePaths(settings).map((i) => ({ ...i, from: 'settings' })), ...imagePaths(home).map((i) => ({ ...i, from: 'home' })));
  assert.ok(all.length > 10);
  for (const img of all) {
    const base = img.from === 'settings' ? join(root, 'settings') : img.from === 'home' ? join(root, 'home') : dirname(img.from);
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

test('le logo de la Ville de Bruxelles est sur l\'accueil, aucune trace de la FWB', () => {
  const bxl = settings.partners.find((p) => /ville de bruxelles/i.test(p.name));
  assert.ok(bxl?.logo && bxl.showOnHome);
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
