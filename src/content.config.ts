import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  aboutSchema,
  eventSchema,
  homeSchema,
  newsSchema,
  projectSchema,
  settingsSchema,
} from './lib/schemas.ts';

// Les fichiers Markdown/JSON sont rangés à la même profondeur (src/content/<collection>/<fichier>)
// pour que les chemins d'images relatifs (../../assets/…) soient identiques partout.
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) => projectSchema(image),
});
const events = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/events' }),
  schema: ({ image }) => eventSchema(image),
});
const news = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/news' }),
  schema: ({ image }) => newsSchema(image),
});
const settings = defineCollection({
  loader: glob({ pattern: 'settings.json', base: './src/content/settings' }),
  schema: ({ image }) => settingsSchema(image),
});
const home = defineCollection({
  loader: glob({ pattern: 'home.json', base: './src/content/home' }),
  schema: ({ image }) => homeSchema(image),
});

const about = defineCollection({
  loader: glob({ pattern: 'about.json', base: './src/content/about' }),
  schema: ({ image }) => aboutSchema(image),
});

export const collections = { projects, events, news, settings, home, about };
