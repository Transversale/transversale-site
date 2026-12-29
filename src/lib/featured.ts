// Sélection et normalisation de l'entrée « à la une » (actualité, événement ou texte libre).
// Logique pure : testable avec `node --test`.
import { shown } from './clean.ts';
import { eventDateBlock, isUpcoming } from './events.ts';

export interface HeroConfig {
  source: 'auto' | 'news' | 'event' | 'text';
  news?: { id: string };
  event?: { id: string };
  title?: string;
  text?: string;
  image?: unknown;
  link?: { label: string; url: string };
}

export type HeroResult<N, E> =
  | { kind: 'text'; title: string; text?: string; image?: unknown; link?: { label: string; url: string } }
  | { kind: 'news'; entry: N }
  | { kind: 'event'; entry: E }
  | null;

/**
 * Résout l'emplacement « à la une » à partir du réglage unique de `home.json` :
 * - `text` : texte libre (`title`, `text`, `link`) ;
 * - `news` : l'actualité référencée (fallback `auto` si la référence est vide) ;
 * - `event` : l'événement référencé ; s'il est déjà passé (ou référence vide), fallback `auto` ;
 * - `auto` : prochain événement à venir (la liste reçue doit déjà exclure passés et `TODO`), sinon `null`.
 */
export function resolveHero<
  N extends { id: string; data: { title: string } },
  E extends { id: string; data: { title: string; date: Date; endDate?: Date } },
>(
  hero: HeroConfig,
  deps: {
    getNewsEntry: (id: string) => N | undefined;
    getEventEntry: (id: string) => E | undefined;
    upcomingEvents: E[];
    now?: Date;
  },
): HeroResult<N, E> {
  if (hero.source === 'text') {
    return { kind: 'text', title: hero.title ?? '', text: hero.text, image: hero.image, link: hero.link };
  }
  if (hero.source === 'news' && hero.news) {
    const entry = deps.getNewsEntry(hero.news.id);
    if (entry) return { kind: 'news', entry };
    throw new Error(`home.json : l'actualité « ${hero.news.id} » n'existe pas`);
  }
  if (hero.source === 'event' && hero.event) {
    const entry = deps.getEventEntry(hero.event.id);
    if (!entry) throw new Error(`home.json : l'événement « ${hero.event.id} » n'existe pas`);
    if (isUpcoming(entry.data, deps.now)) return { kind: 'event', entry };
  }
  const event = deps.upcomingEvents[0];
  return event ? { kind: 'event', entry: event } : null;
}

export interface Featured {
  kind: 'news' | 'event' | 'text';
  title: string;
  /** Une ligne de date ou de lieu (« mai 2027 »). */
  when?: string;
  text?: string;
  link?: { label: string; url: string };
}

interface HeroLike {
  kind: 'news' | 'event' | 'text';
  entry?: { data: any };
  title?: string;
  text?: string;
  link?: { label: string; url: string };
}

export function toFeatured(hero: HeroLike | null | undefined): Featured | null {
  if (!hero) return null;
  if (hero.kind === 'text') {
    const title = shown(hero.title);
    return title ? { kind: 'text', title, text: shown(hero.text), link: hero.link } : null;
  }
  const d = hero.entry!.data;
  const title = shown(d.title);
  if (!title) return null;
  if (hero.kind === 'news') {
    return { kind: 'news', title, text: shown(d.summary), link: d.cta };
  }
  const block = eventDateBlock({ ...d, dateNote: shown(d.dateNote) });
  const place = shown(d.place);
  return {
    kind: 'event',
    title,
    when: [block.big, block.small].filter(Boolean).join(' '),
    text: shown(d.summary) ?? place,
    link: d.link,
  };
}
