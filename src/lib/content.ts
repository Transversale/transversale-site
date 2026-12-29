// Accès au contenu côté pages (utilise le runtime Astro).
import { getCollection, getEntry } from 'astro:content';
import { byDateDesc, upcoming } from './events.ts';
import { withRealTitle } from './clean.ts';
import { resolveHero } from './featured.ts';

export async function getSettings() {
  const entry = await getEntry('settings', 'settings');
  if (!entry) throw new Error('src/content/settings/settings.json introuvable');
  return entry.data;
}

export async function getHome() {
  const entry = await getEntry('home', 'home');
  if (!entry) throw new Error('src/content/home/home.json introuvable');
  return entry.data;
}

export async function getAbout() {
  const entry = await getEntry('about', 'about');
  if (!entry) throw new Error('src/content/about/about.json introuvable');
  return entry.data;
}

/** Projets actifs, dans l'ordre choisi par l'éditrice. */
export async function getProjects() {
  const all = await getCollection('projects', ({ data }) => data.active);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Événements à venir uniquement (les passés sont retirés à chaque build). */
export async function getUpcomingEvents(now = new Date()) {
  return upcoming(withRealTitle(await getCollection('events')), now);
}

/** Tous les événements, passés compris (jamais supprimés : la page Agenda les range dans « passés »). */
export async function getEvents() {
  return withRealTitle(await getCollection('events'));
}

/** Actualités, de la plus récente à la plus ancienne, sans les exemples encore marqués TODO. */
export async function getNews() {
  return byDateDesc(withRealTitle(await getCollection('news')));
}

/**
 * Emplacement « à la une » de l'accueil, piloté uniquement depuis `home.json` :
 * - `text` : texte libre (`title`, `text`, `link`) ;
 * - `news` : l'actualité référencée (si vide : mode `auto`) ;
 * - `event` : l'événement référencé ; s'il est déjà passé (ou vide), mode `auto` ;
 * - `auto` : prochain événement à venir (hors `TODO` et hors passés), sinon `null`.
 */
export async function getHero(now = new Date()) {
  const { hero } = await getHome();
  const [newsEntry, eventEntry, upcomingEvents] = await Promise.all([
    hero.source === 'news' && hero.news ? getEntry('news', hero.news.id) : undefined,
    hero.source === 'event' && hero.event ? getEntry('events', hero.event.id) : undefined,
    getUpcomingEvents(now),
  ]);
  return resolveHero(hero, {
    getNewsEntry: () => newsEntry,
    getEventEntry: () => eventEntry,
    upcomingEvents,
    now,
  });
}
