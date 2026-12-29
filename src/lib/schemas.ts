// Schémas zod des collections. Séparés de content.config.ts pour pouvoir être
// testés avec `node --test` (sans le runtime Astro) : `image` est injecté.
import { z } from 'astro/zod';
import { isYoutubeUrl } from './youtube.ts';

type ImageFn = () => z.ZodType;

export const NEWS_TEMPLATES = ['annonce', 'recit', 'galerie', 'bref'] as const;

const blank = (v: unknown) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

/**
 * Pages CMS enregistre un objet optionnel laissé vide sous la forme {} (ou avec des champs vides).
 * `unset` dit si la valeur brute équivaut à « rien de renseigné » : l'objet est alors absent (undefined).
 */
const tolerant = <T extends z.ZodType>(schema: T, unset: (o: Record<string, unknown>) => boolean) => {
  const isUnset = (v: unknown) => blank(v) || (typeof v === 'object' && !Array.isArray(v) && unset(v as Record<string, unknown>));
  return {
    optional: () => z.preprocess((v) => (isUnset(v) ? undefined : v), schema.optional()) as unknown as z.ZodOptional<T>,
    /** Liste dont les éléments vides sont ignorés. */
    list: () =>
      z.preprocess((v) => (Array.isArray(v) ? v.filter((i) => !isUnset(i)) : v), z.array(schema).default([])) as unknown as z.ZodDefault<z.ZodArray<T>>,
  };
};

/** Photo avec texte alternatif obligatoire (accessibilité). */
const pictureSchema = (image: ImageFn) =>
  z.object({
    src: image(),
    alt: z.string().min(1, 'Le texte alternatif est obligatoire'),
    caption: z.string().optional(),
  });

/** Sans fichier, la photo est considérée comme absente (avec un fichier, le texte alternatif reste obligatoire). */
export const picture = (image: ImageFn) => pictureSchema(image);
const pictures = (image: ImageFn) => tolerant(pictureSchema(image), (o) => blank(o.src));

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

const linkSchema = z.object({
  label: z.string().min(1),
  /** https://…, mailto:…, tel:…, ou chemin interne du site (/projets/imana/). Une adresse nue (« www.site.be ») ou javascript: est refusée. */
  url: z.string().min(1).refine((u) => /^(https?:\/\/\S+|mailto:\S+|tel:\S+|\/\S*|#\S+)$/i.test(u.trim()), {
    message: 'Adresse invalide : commencer par https://, mailto:, tel: ou / (page du site)',
  }),
});

/** Lien incomplet (libellé ou adresse manquants) = pas de lien. */
const links = tolerant(linkSchema, (o) => blank(o.label) || blank(o.url));

/** Vidéo YouTube intégrée : l'adresse doit être celle d'une vidéo YouTube, le titre sert d'intitulé accessible. */
const videoSchema = z.object({
  url: z.string().refine(isYoutubeUrl, 'Adresse YouTube invalide (ex. https://www.youtube.com/watch?v=…)'),
  title: z.string().min(1, 'Le titre de la vidéo est obligatoire'),
});
const videos = tolerant(videoSchema, (o) => blank(o.url) && blank(o.title));

const day = z.coerce.date();

export const projectSchema = (image: ImageFn) =>
  z.object({
    title: z.string(),
    summary: z.string().describe('Résumé court, visible sur la carte fermée'),
    discipline: z.string().describe('Type / discipline, ex. « Fanfare de rue »'),
    order: z.number().int().default(100),
    active: z.boolean().default(true),
    images: pictures(image).list(),
    videos: videos.list(),
    links: links.list(),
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
    image: pictures(image).optional(),
    link: links.optional(),
    project: ref('projects').optional(),
  });

export const newsSchema = (image: ImageFn) =>
  z.object({
    title: z.string(),
    date: day,
    summary: z.string().optional().describe('Chapeau'),
    template: z.enum(NEWS_TEMPLATES).default('annonce'),
    image: pictures(image).optional(),
    gallery: pictures(image).list(),
    videos: videos.list(),
    cta: links.optional(),
  });

/** « support » : pouvoir subsidiant (« Avec le soutien de ») ; « partner » : partenaire (« Partenaires »). */
export const PARTNER_ROLES = ['support', 'partner'] as const;

const partner = (image: ImageFn) =>
  z.object({
    name: z.string(),
    role: z.enum(PARTNER_ROLES).default('partner'),
    url: z.string().optional(),
    logo: pictures(image).optional(),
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
    social: links.list(),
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
    image: pictures(image).optional(),
    /** Création de l'asbl, jusqu'aux deux-points qui annoncent les objectifs. */
    intro: z.string(),
    objectives: z.array(z.string().min(1)).min(1),
    /** Titre court de la section des activités (« Nos activités »). */
    activitiesTitle: z.string(),
    /** Une activité : son texte et le nom de son icône Material Symbols (tapé dans Pages CMS ; vide ou inconnu : icône générique, voir material-icons.ts). Une simple chaîne (ancien format) reste acceptée. */
    activities: z.array(z.preprocess(
      (a) => (typeof a === 'string' ? { text: a } : a),
      z.object({ text: z.string().min(1), icon: z.preprocess((v) => (blank(v) ? undefined : v), z.string().optional()) }),
    )).min(1),
  });

/** Texte d'un champ de l'appel à l'action ; laissé vide dans Pages CMS, il reprend le texte d'origine. */
export const CLOSING_DEFAULTS = {
  title: 'Programmer nos projets',
  lead: 'Fanfare de rue, création jeune public, film, ateliers : parlez-nous de votre lieu, de votre date et de votre public, nous vous répondons par e-mail.',
  /** Bouton par défaut ; l'adresse (mailto: de l'e-mail du site) est ajoutée par la page. */
  linkLabel: 'Écrire à Transversale',
} as const;
const orDefault = (fallback: string) => z.preprocess((v) => (blank(v) ? undefined : v), z.string().default(fallback));

export const homeSchema = (image: ImageFn) =>
  z.object({
    hero: z.object({
      /** news | event : référence ; text : texte libre ; auto : prochain événement à venir */
      source: z.enum(['auto', 'news', 'event', 'text']).default('auto'),
      news: ref('news').optional(),
      event: ref('events').optional(),
      title: z.string().optional(),
      text: z.string().optional(),
      image: pictures(image).optional(),
      link: links.optional(),
    }),
    /** Présentation : le grand titre et l'accroche du héros de l'accueil (les missions et la photo sont dans la page À propos).
     *  Le titre est une seule phrase ; un retour à la ligne y marque un cran de l'escalier (sans retour, le texte passe à la ligne tout seul). */
    intro: z.object({
      title: z.string().trim().min(1).default('Créer, transmettre\net accompagner\nensemble'),
      text: z.string(),
    }),
    /** Aperçu des projets sur l'accueil : trois projets choisis pour montrer la variété (le reste est sur /projets/). */
    projects: z.object({ featured: z.array(ref('projects')).min(1).max(3) }),
    /** Appel à l'action de fin de page (au-dessus du pied de page) : titre, texte et bouton (https://…, mailto:… ou page du site). */
    closing: z.preprocess(
      (v) => v ?? {},
      z.object({
        title: orDefault(CLOSING_DEFAULTS.title),
        lead: orDefault(CLOSING_DEFAULTS.lead),
        link: links.optional(),
      }),
    ),
    /** Photo posée à côté des prochaines dates. */
    agenda: z.object({ image: pictures(image).optional() }).default({}),
    sections: z.object({
      agenda: z.boolean().default(true),
      projects: z.boolean().default(true),
      news: z.boolean().default(true),
    }),
    agendaCount: z.number().int().min(1).max(3).default(3),
    newsCount: z.number().int().min(1).default(3),
  });
