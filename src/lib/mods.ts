import { getCollection } from 'astro:content';

export const getMods = async () =>
  (await getCollection('mods')).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf() || a.id.localeCompare(b.id),
  );

// Wikis of mods that are not listed yet, in one language.
export const getPreviewWikis = async (locale: string, mods: { id: string }[]) =>
  (await getCollection('wiki')).filter((wiki) => {
    const [id, language] = wiki.id.split('/');
    return language === locale && wiki.data.unreleased && !mods.some((mod) => mod.id === id);
  });
