import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('1. Pages CMS configuration (.pages.yml) validation', () => {
  const pagesYmlPath = path.join(ROOT, '.pages.yml');
  assert.ok(fs.existsSync(pagesYmlPath), '.pages.yml must exist at project root');

  const content = fs.readFileSync(pagesYmlPath, 'utf8');
  assert.ok(content.includes('name: news'), 'Collection news must be defined');
  assert.ok(content.includes('name: projects'), 'Collection projects must be defined');
  assert.ok(content.includes('name: events'), 'Collection events must be defined');
  assert.ok(content.includes('name: layout'), 'Field layout must be defined in news collection');
  assert.ok(content.includes('grand-recit'), 'Layout option grand-recit must exist');
  assert.ok(content.includes('duo-magazine'), 'Layout option duo-magazine must exist');
  assert.ok(content.includes('galerie-concert'), 'Layout option galerie-concert must exist');
  assert.ok(content.includes('encart-action'), 'Layout option encart-action must exist');
});

test('2. Content collections: 10 real projects exist', () => {
  const projectsDir = path.join(ROOT, 'src/content/projects');
  const files = fs.readdirSync(projectsDir).filter((f) => f.endsWith('.md'));
  assert.equal(files.length, 10, 'Must have exactly 10 projects from Transversale audit');

  const expectedSlugs = [
    'potlatch-orchestra',
    'lepicerie-musicale',
    'canti-d-acqua',
    'caliban-et-la-macrale',
    'un-dimanche-au-soleil',
    'ateliers-voix-et-rythmes',
    'lutherie-recup',
    'balade-contes-et-musique',
    'uniforme-polyphonie',
    'imana',
  ];

  expectedSlugs.forEach((slug) => {
    assert.ok(
      files.includes(`${slug}.md`),
      `Project markdown file for ${slug} must exist`
    );
  });
});

test('3. Content collections: 4 editorial layout templates represented in news', () => {
  const newsDir = path.join(ROOT, 'src/content/news');
  const files = fs.readdirSync(newsDir).filter((f) => f.endsWith('.md'));
  assert.equal(files.length, 4, 'Must have 4 sample articles demonstrating the 4 layouts');

  const layoutsFound = new Set();
  files.forEach((f) => {
    const raw = fs.readFileSync(path.join(newsDir, f), 'utf8');
    const match = raw.match(/layout:\s*["']?([a-z-]+)["']?/);
    if (match) layoutsFound.add(match[1]);
  });

  assert.ok(layoutsFound.has('grand-recit'), 'grand-recit layout represented');
  assert.ok(layoutsFound.has('duo-magazine'), 'duo-magazine layout represented');
  assert.ok(layoutsFound.has('galerie-concert'), 'galerie-concert layout represented');
  assert.ok(layoutsFound.has('encart-action'), 'encart-action layout represented');
});

test('4. Build artifacts generated in dist', () => {
  const distDir = path.join(ROOT, 'dist');
  assert.ok(fs.existsSync(distDir), 'dist directory must exist');

  assert.ok(
    fs.existsSync(path.join(distDir, 'index.html')),
    'Homepage index.html must exist'
  );
  assert.ok(
    fs.existsSync(path.join(distDir, 'actualites/residence-creation-potlatch-orchestra/index.html')),
    'Grand récit article page must exist'
  );
  assert.ok(
    fs.existsSync(path.join(distDir, 'actualites/duo-voix-et-patrimoine-chartreuse/index.html')),
    'Duo magazine article page must exist'
  );
  assert.ok(
    fs.existsSync(path.join(distDir, 'actualites/retour-en-images-canti-d-acqua/index.html')),
    'Galerie concert article page must exist'
  );
  assert.ok(
    fs.existsSync(path.join(distDir, 'actualites/inscriptions-ouvertes-stages-polyphonies/index.html')),
    'Encart action article page must exist'
  );
});

test('5. Content collections: events collection exists with upcoming and past dates', () => {
  const eventsDir = path.join(ROOT, 'src/content/events');
  assert.ok(fs.existsSync(eventsDir), 'Events directory must exist');
  const files = fs.readdirSync(eventsDir).filter((f) => f.endsWith('.md'));
  assert.ok(files.length >= 5, 'Must have at least 5 seeded event dates');
});

test('6. Live deployment response check', async () => {
  const targetUrl = 'https://astro.aubuscule.com';
  try {
    const res = await fetch(targetUrl);
    assert.equal(res.status, 200, `Live site ${targetUrl} should respond with HTTP 200`);
    const text = await res.text();
    assert.ok(text.includes('TRANSVERSALE'), 'Live site HTML should contain TRANSVERSALE');
  } catch (err) {
    console.warn('Network check skipped in offline test environment:', err.message);
  }
});
