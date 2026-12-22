import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import { youtubeId, youtubeEmbedUrl, isYoutubeUrl } from '../src/lib/youtube.ts';
import { projectSchema } from '../src/lib/schemas.ts';

const ID = 'dQw4w9WgXcQ';
const EMBED = `https://www.youtube-nocookie.com/embed/${ID}`;

test('youtubeId : formats d’adresse valides', () => {
  for (const url of [
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/watch?v=${ID}&t=42s&si=abc&list=PLxyz`,
    `https://www.youtube.com/watch?list=PLxyz&v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc&t=10`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
    `  https://www.youtube.com/watch?v=${ID}  `,
  ]) assert.equal(youtubeId(url), ID, url);
  assert.equal(youtubeId('https://youtu.be/a-b_C1d2E3f'), 'a-b_C1d2E3f');
});

test('youtubeId : adresses invalides ou non-YouTube rejetées', () => {
  for (const url of [
    '', 'texte', undefined, null, 42,
    'https://vimeo.com/123456789',
    `https://evil.com/watch?v=${ID}`,
    `https://youtube.com.evil.com/watch?v=${ID}`,
    `https://notyoutube.com/embed/${ID}`,
    `javascript:alert('${ID}')`,
    `ftp://youtu.be/${ID}`,
    'https://www.youtube.com/watch?v=court',
    'https://www.youtube.com/watch?v=tropLongueIdentifiant',
    'https://www.youtube.com/watch?v=abc!defghij',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/',
    'https://youtu.be/',
    'https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx',
  ]) assert.equal(youtubeId(url), null, String(url));
});

test('youtubeEmbedUrl : adresse sans cookies', () => {
  assert.equal(youtubeEmbedUrl(`https://youtu.be/${ID}`), EMBED);
  assert.equal(youtubeEmbedUrl('https://vimeo.com/1'), null);
  assert.equal(isYoutubeUrl(`https://www.youtube.com/shorts/${ID}`), true);
  assert.equal(isYoutubeUrl('nope'), false);
});

test('projectSchema : champ videos', () => {
  const schema = projectSchema(() => z.string());
  const base = { title: 'T', summary: 'S', discipline: 'D' };
  assert.deepEqual(schema.parse(base).videos, []);
  assert.deepEqual(schema.parse({ ...base, videos: [] }).videos, []);
  const ok = schema.parse({ ...base, videos: [{ url: `https://youtu.be/${ID}`, title: 'Concert' }] });
  assert.equal(ok.videos[0].title, 'Concert');
  assert.equal(schema.safeParse({ ...base, videos: [{ url: 'https://vimeo.com/1', title: 'x' }] }).success, false);
  assert.equal(schema.safeParse({ ...base, videos: [{ url: `https://youtu.be/${ID}`, title: '' }] }).success, false);
  assert.equal(schema.safeParse({ ...base, videos: [{ url: `https://youtu.be/${ID}` }] }).success, false);
});

test('.pages.yml : YAML valide, champ videos juste après images', () => {
  const cfg = parse(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'));
  const group = cfg.content.find((c) => c.name === 'contenu');
  const projects = group.items.find((c) => c.name === 'projects');
  const names = projects.fields.map((f) => f.name);
  assert.equal(names[names.indexOf('images') + 1], 'videos');
  const videos = projects.fields.find((f) => f.name === 'videos');
  assert.deepEqual(videos.fields.map((f) => f.name), ['url', 'title']);
  assert.ok(videos.list);
});
