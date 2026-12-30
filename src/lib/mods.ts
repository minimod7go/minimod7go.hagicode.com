import { getCollection } from 'astro:content';

export const getMods = async () =>
  (await getCollection('mods')).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf() || a.id.localeCompare(b.id),
  );
