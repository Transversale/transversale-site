// Une ligne de la liste des dates (DateList) : la même forme pour l'agenda (événements) et les actualités.
// Les textes encore marqués TODO ne s'affichent pas (shown) ; la typographie française est appliquée.
import type { CollectionEntry } from 'astro:content';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { dayString, eventDateBlock, lastDay } from './events.ts';
import { shown } from './clean.ts';
import { typo } from './typo.ts';
import { youtubeClips } from './youtube.ts';

export interface DateItem {
  /** Ancre de la ligne (actualités : nom du fichier), pour pointer vers une actualité précise. */
  id?: string;
  /** AAAA-MM-JJ, pour <time datetime>. */
  datetime: string;
  /** Dernier jour (AAAA-MM-JJ), pour ranger l'événement « à venir » ou « passé » (agenda). */
  last?: string;
  /** Grand chiffre ou mot (« 21–23 », « mai »). */
  big: string;
  /** Second niveau (« décembre 2026 »). */
  small?: string;
  title: string;
  /** Heure et lieu, sur une ligne. */
  meta?: string;
  text?: string;
  link?: { url: string; label: string };
  /** Lien vers la fiche du projet concerné (agenda), si le projet est affiché sur le site. */
  project?: { url: string; title: string };
  /** Vidéos YouTube intégrées (actualités). */
  videos?: { src: string; title: string }[];
  /** Mise en page d'une actualité : annonce, récit, galerie ou brève (absente pour l'agenda). */
  template?: 'annonce' | 'recit' | 'galerie' | 'bref';
  /** Photo principale (annonce, récit) et photos de la galerie. */
  image?: Photo;
  gallery?: Photo[];
  /** Texte de l'actualité (Markdown rendu), sans TODO. */
  Content?: AstroComponentFactory;
}

export interface Photo {
  src: ImageMetadata;
  alt: string;
  caption?: string;
}

function linkOf(link: { url: string; label: string } | undefined, fallback?: string) {
  if (!link?.url) return undefined;
  const label = shown(link.label) ?? fallback;
  return label ? { url: link.url, label } : undefined;
}

/** Projets affichés sur le site, par identifiant : un projet masqué (« active » décoché) ne donne pas de lien. */
export type ProjectTitles = Map<string, string>;

export function eventItem(event: CollectionEntry<'events'>, projects: ProjectTitles = new Map()): DateItem {
  const d = event.data;
  const projectTitle = d.project ? projects.get(d.project.id) : undefined;
  const date = eventDateBlock({ ...d, dateNote: shown(d.dateNote) });
  return {
    datetime: dayString(d.date),
    last: lastDay(d),
    big: date.big,
    small: date.small || undefined,
    title: shown(d.title) ?? '',
    meta: [shown(d.time), shown(d.place)].filter(Boolean).join(' · ') || undefined,
    text: shown(d.summary),
    link: linkOf(d.link, 'En savoir plus'),
    image: d.image ? photoOf(d.image) : undefined,
    project: d.project && projectTitle ? { url: `/projets/${d.project.id}/`, title: projectTitle } : undefined,
  };
}

const dayFmt = new Intl.DateTimeFormat('fr-BE', { timeZone: 'UTC', day: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('fr-BE', { timeZone: 'UTC', month: 'long', year: 'numeric' });

const photoOf = (p: { src: ImageMetadata; alt: string; caption?: string }): Photo => ({
  src: p.src,
  alt: typo(p.alt),
  caption: shown(p.caption),
});

export function newsItem(item: CollectionEntry<'news'>, Content?: AstroComponentFactory): DateItem {
  const d = item.data;
  const template = d.template;
  return {
    id: item.id,
    template,
    // la brève n'a pas de photo ; la galerie montre ses photos, pas une photo principale
    image: d.image && (template === 'annonce' || template === 'recit') ? photoOf(d.image) : undefined,
    gallery: template === 'galerie' ? d.gallery.map(photoOf) : undefined,
    Content,
    datetime: dayString(d.date),
    big: dayFmt.format(d.date),
    small: monthFmt.format(d.date),
    title: shown(d.title) ?? '',
    text: shown(d.summary),
    link: linkOf(d.cta),
    videos: youtubeClips(d.videos),
  };
}

/** Version courte d'une actualité pour l'accueil : date, titre, chapeau et lien vers la page Actualités (ni photo, ni vidéo, ni texte). */
export function newsTeaser(item: CollectionEntry<'news'>): DateItem {
  const full = newsItem(item);
  return {
    datetime: full.datetime,
    big: full.big,
    small: full.small,
    title: full.title,
    text: full.text,
    link: { url: `/actualites/#${item.id}`, label: 'Lire l\u2019actualité' },
  };
}
