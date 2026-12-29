import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { eventItem, newsItem, newsTeaser } from '../src/lib/date-items.ts';

const event = (data) => ({ id: 'e', data: { title: 'Concert', date: new Date('2026-12-21'), place: 'Bruxelles', ...data } });
const photo = { src: { src: '/p.jpg', width: 10, height: 10, format: 'jpg' }, alt: 'Une photo' };

test('agenda : sans photo ni projet, rien en plus', () => {
  const item = eventItem(event({}));
  assert.equal(item.image, undefined);
  assert.equal(item.project, undefined);
});

test('agenda : la photo et le lien « Voir le projet » apparaissent quand ils sont remplis', () => {
  const item = eventItem(event({ image: photo, project: { id: 'imana' } }), new Map([['imana', 'Imana']]));
  assert.equal(item.image?.alt, 'Une photo');
  assert.deepEqual(item.project, { url: '/projets/imana/', title: 'Imana' });
});

test('agenda : un projet masqué sur le site ne donne pas de lien mort', () => {
  assert.equal(eventItem(event({ project: { id: 'masque' } }), new Map()).project, undefined);
});

test('accueil : le teaser d’actualité n’a ni photo, ni vidéo, et mène à la page Actualités', () => {
  const news = { id: 'mon-actu', data: { title: 'Nouvelle', date: new Date('2026-12-01'), template: 'recit', summary: 'Chapeau', image: photo, gallery: [], videos: [] } };
  const t = newsTeaser(news);
  assert.equal(t.image, undefined);
  assert.equal(t.videos, undefined);
  assert.equal(t.text, 'Chapeau');
  assert.equal(t.link?.url, '/actualites/#mon-actu');
});

test('réglages : le champ « pays » n’existe plus (le JSON-LD écrit BE lui-même)', () => {
  assert.doesNotMatch(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'), /name: country/);
  assert.doesNotMatch(readFileSync(new URL('../src/content/settings/settings.json', import.meta.url), 'utf8'), /country/);
});

test('agenda : sans lien ni photo, la ligne n’a ni lien, ni photo', () => {
  const item = eventItem(event({ link: undefined, image: undefined }));
  assert.equal(item.link, undefined);
  assert.equal(item.image, undefined);
  // un lien sans adresse ne donne pas de lien mort
  assert.equal(eventItem(event({ link: { url: '', label: 'Billets' } })).link, undefined);
});

test('actualités : sans photo, aucune photo pour aucune mise en page', () => {
  for (const template of ['annonce', 'recit', 'galerie', 'bref']) {
    const news = { id: 'n', data: { title: 'Nouvelle', date: new Date('2026-12-01'), template, gallery: [], videos: [] } };
    const item = newsItem(news);
    assert.equal(item.image, undefined, template);
    assert.deepEqual(item.gallery ?? [], [], template);
  }
});
