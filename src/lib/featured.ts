// Normalise l'entrée « à la une » (actualité, événement ou texte libre) pour <FeaturedBlock>.
// Logique pure : testable avec `node --test`.
import { shown } from './clean.ts';
import { eventDateBlock } from './events.ts';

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
