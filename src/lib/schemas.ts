// Schémas zod des collections. Séparés de content.config.ts pour pouvoir être
// testés avec `node --test` (sans le runtime Astro) : `image` est injecté.
import { z } from 'astro/zod';
import { isYoutubeUrl } from './youtube.ts';

type ImageFn = () => z.ZodType;

export const NEWS_TEMPLATES = ['annonce', 'recit', 'galerie', 'bref'] as const;

/** Photo avec texte alternatif obligatoire (accessibilité). */
export const picture = (image: ImageFn) =>
  z.object({
    src: image(),
    alt: z.string().min(1, 'Le texte alternatif est obligatoire'),
    caption: z.string().optional(),
  });

/**
 * Référence vers une entrée d'une autre collection.
 * Pages CMS enregistre le chemin du fichier (ex. src/content/projects/imana.md) ;
 * on le convertit en { collection, id } — la forme que renvoie reference() d'Astro —
 * pour pouvoir utiliser getEntry() directement.
 */
export const ref = <C extends string>(collection: C) =>
  z.string().transform((value) => ({
    collection,
    id: value.split('/').pop()!.replace(/\.(md|mdx|json|ya?ml)$/i, ''),
  }));

const link = z.object({
  label: z.string().min(1),
  /** https://…, mailto:…, tel:…, ou chemin interne du site (/projets/imana/). Une adresse nue (« www.site.be ») ou javascript: est refusée. */
  url: z.string().min(1).refine((u) => /^(https?:\/\/\S+|mailto:\S+|tel:\S+|\/\S*|#\S+)$/i.test(u.trim()), {
    message: 'Adresse invalide : commencer par https://, mailto:, tel: ou / (page du site)',
  }),
});

/** Vidéo YouTube intégrée : l'adresse doit être celle d'une vidéo YouTube, le titre sert d'intitulé accessible. */
const video = z.object({
  url: z.string().refine(isYoutubeUrl, 'Adresse YouTube invalide (ex. https://www.youtube.com/watch?v=…)'),
  title: z.string().min(1, 'Le titre de la vidéo est obligatoire'),
});

const day = z.coerce.date();

export const projectSchema = (image: ImageFn) =>
  z.object({
    title: z.string(),
    summary: z.string().describe('Résumé court, visible sur la carte fermée'),
    discipline: z.string().describe('Type / discipline, ex. « Fanfare de rue »'),
    order: z.number().int().default(100),
    active: z.boolean().default(true),
    images: z.array(picture(image)).default([]),
    videos: z.array(video).default([]),
    links: z.array(link).default([]),
  });

export const eventSchema = (image: ImageFn) =>
  z.object({
    title: z.string(),
    date: day,
    endDate: day.optional(),
    /** Texte libre affiché à la place de la date quand elle n'est pas fixée (ex. « mai 2027 »). */
    dateNote: z.string().optional(),
    time: z.string().optional(),
    place: z.string(),
    summary: z.string().optional(),
    image: picture(image).optional(),
    link: link.optional(),
    project: ref('projects').optional(),
    featured: z.boolean().default(false),
  });

export const newsSchema = (image: ImageFn) =>
  z.object({
    title: z.string(),
    date: day,
    summary: z.string().optional().describe('Chapeau'),
    template: z.enum(NEWS_TEMPLATES).default('annonce'),
    featured: z.boolean().default(false),
    image: picture(image).optional(),
    gallery: z.array(picture(image)).default([]),
    videos: z.array(video).default([]),
    cta: link.optional(),
  });

/** « support » : pouvoir subsidiant (« Avec le soutien de ») ; « partner » : partenaire (« Partenaires »). */
export const PARTNER_ROLES = ['support', 'partner'] as const;

const partner = (image: ImageFn) =>
  z.object({
    name: z.string(),
    role: z.enum(PARTNER_ROLES).default('partner'),
    url: z.string().optional(),
    logo: picture(image).optional(),
    /** Affiché sur l'accueil (la Ville de Bruxelles : obligatoire). */
    showOnHome: z.boolean().default(false),
  });

export const settingsSchema = (image: ImageFn) =>
  z.object({
    siteName: z.string(),
    legalName: z.string(),
    tagline: z.string().optional(),
    email: z.string().email(),
    address: z.object({
      street: z.string(),
      postalCode: z.string(),
      city: z.string(),
    }),
    companyNumber: z.string().optional(),
    foundedYear: z.number().int().optional(),
    social: z.array(link).default([]),
    partners: z.array(partner(image)).default([]),
  });

/** Page « À propos » : texte institutionnel (« Qui sommes-nous ? »), repris de l'ancien site. */
export const aboutSchema = (image: ImageFn) =>
  z.object({
    /** Accroche d'ouverture (texte propre à cette page, distinct de la présentation de l'accueil). */
    lead: z.string(),
    /** Les trois missions (bande prune). */
    missions: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
    /** Portrait de l'ouverture. */
    image: picture(image).optional(),
    /** Création de l'asbl, jusqu'aux deux-points qui annoncent les objectifs. */
    intro: z.string(),
    objectives: z.array(z.string().min(1)).min(1),
    /** Titre court de la section des activités (« Nos activités »). */
    activitiesTitle: z.string(),
    activities: z.array(z.string().min(1)).min(1),
  });

export const homeSchema = (image: ImageFn) =>
  z.object({
    hero: z.object({
      /** news | event : référence ; text : texte libre ; auto : première actu « à la une », sinon prochain événement « à la une » */
      source: z.enum(['auto', 'news', 'event', 'text']).default('auto'),
      news: ref('news').optional(),
      event: ref('events').optional(),
      title: z.string().optional(),
      text: z.string().optional(),
      image: picture(image).optional(),
      link: link.optional(),
    }),
    /** Présentation : l'accroche du héros de l'accueil (les missions et la photo sont dans la page À propos). */
    intro: z.object({ text: z.string() }),
    /** Aperçu des projets sur l'accueil : trois projets choisis pour montrer la variété (le reste est sur /projets/). */
    projects: z.object({ featured: z.array(ref('projects')).min(1).max(3) }),
    /** Photo posée à côté des prochaines dates. */
    agenda: z.object({ image: picture(image).optional() }).default({}),
    sections: z.object({
      agenda: z.boolean().default(true),
      projects: z.boolean().default(true),
      news: z.boolean().default(true),
      partners: z.boolean().default(true),
    }),
    agendaCount: z.number().int().min(1).max(3).default(3),
    newsCount: z.number().int().min(1).default(3),
  });
