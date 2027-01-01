import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { GAME_IDS } from './lib/site';

// One JSON file per published mod. Written by scripts/sync-mods.mjs; do not edit by hand.
const mods = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/mods' }),
  schema: ({ image }) => {
    const text = z.object({ title: z.string().min(1), summary: z.string().min(1) });
    return z.object({
      game: z.enum(GAME_IDS),
      workshopId: z.string().regex(/^\d+$/),
      publishedAt: z.coerce.date(),
      zh: text,
      en: text,
      preview: image(),
      screenshots: z.array(image()),
    });
  },
});

// Hand-written pages: src/content/wiki/<mod id>/{zh,en}.md. Kept apart from the directories sync:mods clears.
// A mod that is not on the Workshop yet has no file in `mods`: its pages set `unreleased`, `title` and `game`.
const wiki = defineCollection({
  loader: glob({ pattern: '*/{zh,en}.md', base: './src/content/wiki' }),
  schema: z.object({
    unreleased: z.boolean().optional(),
    title: z.string().min(1).optional(),
    game: z.enum(GAME_IDS).optional(),
  }),
});

export const collections = { mods, wiki };
