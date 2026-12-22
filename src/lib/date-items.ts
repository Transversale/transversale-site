// Une ligne de la liste des dates (DateList) : la même forme pour l'agenda (événements) et les actualités.
// Les textes encore marqués TODO ne s'affichent pas (shown) ; la typographie française est appliquée.
import type { CollectionEntry } from 'astro:content';
import { dayString, eventDateBlock } from './events.ts';
import { shown } from './clean.ts';
import { youtubeClips } from './youtube.ts';

export interface DateItem {
  /** AAAA-MM-JJ, pour <time datetime>. */
  datetime: string;
  /** Grand chiffre ou mot (« 21–23 », « mai »). */
  big: string;
  /** Second niveau (« décembre 2026 »). */
  small?: string;
  title: string;
  /** Heure et lieu, sur une ligne. */
  meta?: string;
  text?: string;
  link?: { url: string; label: string };
  /** Vidéos YouTube intégrées (actualités). */
  videos?: { src: string; title: string }[];
}

function linkOf(link: { url: string; label: string } | undefined, fallback?: string) {
  if (!link?.url) return undefined;
  const label = shown(link.label) ?? fallback;
  return label ? { url: link.url, label } : undefined;
}

export function eventItem(event: CollectionEntry<'events'>): DateItem {
  const d = event.data;
  const date = eventDateBlock({ ...d, dateNote: shown(d.dateNote) });
  return {
    datetime: dayString(d.date),
    big: date.big,
    small: date.small || undefined,
    title: shown(d.title) ?? '',
    meta: [shown(d.time), shown(d.place)].filter(Boolean).join(' · ') || undefined,
    text: shown(d.summary),
    link: linkOf(d.link, 'En savoir plus'),
  };
}

const dayFmt = new Intl.DateTimeFormat('fr-BE', { timeZone: 'UTC', day: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('fr-BE', { timeZone: 'UTC', month: 'long', year: 'numeric' });

export function newsItem(item: CollectionEntry<'news'>): DateItem {
  const d = item.data;
  return {
    datetime: dayString(d.date),
    big: dayFmt.format(d.date),
    small: monthFmt.format(d.date),
    title: shown(d.title) ?? '',
    text: shown(d.summary),
    link: linkOf(d.cta),
    videos: youtubeClips(d.videos),
  };
}
