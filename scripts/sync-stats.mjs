// Writes src/data/stats.json: subscribers, favorites and views of every listed mod, from Steam's public API.
// The deploy workflow runs it daily; the committed file is what local builds show.
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const ids = globSync('src/content/mods/*.json').map((file) => JSON.parse(readFileSync(file, 'utf8')).workshopId);
const form = new URLSearchParams({ itemcount: String(ids.length) });
ids.forEach((id, i) => form.set(`publishedfileids[${i}]`, id));
const response = await fetch('https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/', {
  method: 'POST',
  body: form,
  signal: AbortSignal.timeout(30_000),
});
if (!response.ok) throw new Error(`Steam API: HTTP ${response.status}`);
const items = (await response.json()).response.publishedfiledetails
  .filter((d) => d.result === 1)
  .sort((a, b) => a.publishedfileid.localeCompare(b.publishedfileid))
  .map((d) => [d.publishedfileid, { subscriptions: Number(d.subscriptions), favorites: Number(d.favorited), views: Number(d.views) }]);
// A failed run leaves the deployed site as it was, which is better than publishing zeros.
if (items.length === 0 || items.some(([, s]) => Object.values(s).some((n) => !Number.isFinite(n)))) {
  throw new Error('Steam returned no usable statistics.');
}

mkdirSync('src/data', { recursive: true });
const stats = { collectedAt: new Date().toISOString(), items: Object.fromEntries(items) };
writeFileSync('src/data/stats.json', `${JSON.stringify(stats, null, 2)}\n`);
console.log(`Wrote statistics of ${items.length} of ${ids.length} mods.`);
