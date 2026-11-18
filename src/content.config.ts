import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    date: z.string().or(z.date()),
    layout: z.enum(['grand-recit', 'duo-magazine', 'galerie-concert', 'encart-action']).default('grand-recit'),
    excerpt: z.string().optional(),
    cover_image: z.string().optional(),
    caption: z.string().optional(),
    images: z.array(z.string()).optional(),
    cta_label: z.string().optional(),
    cta_url: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    order: z.number().default(99),
    category: z.string(),
    short_desc: z.string(),
    cover_image: z.string().optional(),
    contact_email: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    date: z.string().or(z.date()),
    time: z.string().optional(),
    project: z.string(),
    venue: z.string(),
    city: z.string(),
    ticket_url: z.string().optional(),
    free_entry: z.boolean().default(false),
  }),
});

export const collections = { news, projects, events };
