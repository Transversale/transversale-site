// Accès au contenu côté pages (utilise le runtime Astro).
import { getCollection, getEntry } from 'astro:content';
import { byDateDesc, upcoming } from './events.ts';
import { withRealTitle } from './clean.ts';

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
 * Emplacement « à la une » de l'accueil.
 * - source news / event : l'entrée référencée dans home.json ;
 * - text : texte libre ;
 * - auto (ou référence introuvable) : première actualité « à la une », sinon premier événement
 *   « à la une » à venir, sinon prochain événement.
 */
export async function getHero() {
  const home = await getHome();
  const { hero } = home;
  if (hero.source === 'text') {
    return { kind: 'text' as const, title: hero.title ?? '', text: hero.text, image: hero.image, link: hero.link };
  }
  if (hero.source === 'news' && hero.news) {
    const entry = await getEntry('news', hero.news.id);
    if (entry) return { kind: 'news' as const, entry };
    throw new Error(`home.json : l'actualité « ${hero.news.id} » n'existe pas`);
  }
  if (hero.source === 'event' && hero.event) {
    const entry = await getEntry('events', hero.event.id);
    if (entry) return { kind: 'event' as const, entry };
    throw new Error(`home.json : l'événement « ${hero.event.id} » n'existe pas`);
  }
  const news = (await getNews()).find((n) => n.data.featured);
  if (news) return { kind: 'news' as const, entry: news };
  const events = await getUpcomingEvents();
  const event = events.find((e) => e.data.featured) ?? events[0];
  return event ? { kind: 'event' as const, entry: event } : null;
}
