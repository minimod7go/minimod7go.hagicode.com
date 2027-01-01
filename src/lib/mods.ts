import { getCollection, type CollectionEntry } from 'astro:content';
import stats from '../data/stats.json';

export const getMods = async () =>
  (await getCollection('mods')).sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf() || a.id.localeCompare(b.id),
  );

export const statsOf = (workshopId: string) =>
  (stats.items as Record<string, { subscriptions: number; favorites: number; views: number }>)[workshopId];
export const collectedAt = stats.collectedAt;

// Most subscribed first. The sort is stable, so ties keep the newest-first order of getMods.
export const bySubscriptions = (mods: CollectionEntry<'mods'>[]) =>
  [...mods].sort((a, b) => (statsOf(b.data.workshopId)?.subscriptions ?? 0) - (statsOf(a.data.workshopId)?.subscriptions ?? 0));

// Wikis of mods that are not listed yet, in one language.
export const getPreviewWikis = async (locale: string, mods: { id: string }[]) =>
  (await getCollection('wiki')).filter((wiki) => {
    const [id, language] = wiki.id.split('/');
    return language === locale && wiki.data.unreleased && !mods.some((mod) => mod.id === id);
  });
