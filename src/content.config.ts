import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Content is validated at build time. New years add new entries, not new pages.
const days = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/days' }),
  schema: z.object({
    date: z.iso.date(),
    season: z.enum(['advent', 'christmas']),
    seasonLabel: z.string().min(1),
    observance: z.string().min(1),
    theme: z.string().min(1),
    // Editorial homepage palette, not necessarily the Mass vestment colour on this date.
    visualColor: z.enum(['violet', 'rose', 'white', 'red', 'green', 'christmas']),
    art: z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('advent-wreath'), week: z.number().int().min(1).max(4), caption: z.string() }),
      z.object({ kind: z.literal('special-day'), key: z.string(), caption: z.string() }),
    ]),
    thought: z.string().min(1),
    source: z.object({
      reference: z.string().min(1),
      url: z.url().refine(value => value.startsWith('https://'), 'Use an HTTPS link'),
    }),
  }),
});

// Children's activities are weekly and written as Markdown so parents' instructions
// stay separate from the page layout. No global difficulty tiers.
const childrensActivities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/childrens-activities' }),
  schema: z.object({
    week: z.string().regex(/^advent-\d{4}-week-[1-4]$/),
    order: z.number().int().min(1).max(4),
    title: z.string().min(1),
    summary: z.string().min(1),
    categories: z.array(z.enum([
      'Story Time', 'Art & Craft', 'Activity & Game',
      'Theme of the Week in Action', 'Spiritual',
    ])).min(1),
    recurring: z.string().optional(),
  }),
});

export const collections = { days, childrensActivities };
