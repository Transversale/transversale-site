import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typo } from '../src/lib/typo.ts';
import { isTodo, shown, withRealTitle } from '../src/lib/clean.ts';
import { toFeatured } from '../src/lib/featured.ts';
import { eventDateBlock } from '../src/lib/events.ts';
import { isCurrent, NAV } from '../src/lib/nav.ts';

const NB = '\u00a0';

test('typo : espaces insécables avant ; : ! ? et dans les guillemets', () => {
  assert.equal(typo('Venez : c’est gratuit !'), `Venez${NB}: c’est gratuit${NB}!`);
  assert.equal(typo('un « mot »'), `un «${NB}mot${NB}»`);
  assert.equal(typo('mailto:info@transversale.be'), 'mailto:info@transversale.be');
  assert.equal(typo('50 %'), `50${NB}%`);
});

test('clean : les TODO ne s’affichent jamais', () => {
  assert.equal(isTodo('TODO: lieu à confirmer'), true);
  assert.equal(shown('TODO: lieu à confirmer'), undefined);
  assert.equal(shown('mai 2027 (TODO: date à confirmer)'), 'mai 2027');
  assert.equal(shown(''), undefined);
  assert.equal(shown(undefined), undefined);
  assert.deepEqual(withRealTitle([{ data: { title: 'TODO: x' } }, { data: { title: 'Réel' } }]).map((e) => e.data.title), ['Réel']);
});

test('eventDateBlock : plage de jours et mois seul', () => {
  const day = (s) => new Date(`${s}T12:00:00Z`);
  assert.deepEqual(eventDateBlock({ date: day('2026-12-21'), endDate: day('2026-12-23') }), { big: '21–23', small: 'décembre 2026' });
  assert.deepEqual(eventDateBlock({ date: day('2027-05-01'), dateNote: 'mai 2027' }), { big: 'mai', small: '2027' });
});

test('featured : actualité, événement, texte libre', () => {
  assert.equal(toFeatured(null), null);
  const news = toFeatured({ kind: 'news', entry: { data: { title: 'Un mini-festival', summary: 'En mai !', cta: { label: 'Écrire', url: 'mailto:a@b.be' } } } });
  assert.equal(news.title, 'Un mini-festival');
  assert.equal(news.text, `En mai${NB}!`);
  assert.equal(news.link.url, 'mailto:a@b.be');
  assert.equal(toFeatured({ kind: 'news', entry: { data: { title: 'TODO: titre' } } }), null);
  assert.equal(toFeatured({ kind: 'text', title: 'Libre', text: 'Bonjour' }).kind, 'text');
});

test('nav : page courante', () => {
  assert.ok(NAV.length >= 5);
  assert.equal(isCurrent('/agenda/', '/agenda/'), true);
  assert.equal(isCurrent('/agenda/', '/projets/'), false);
});
