// Regenerates src/content/mods and src/assets/mods from the local mod repositories.
// Usage: pnpm run sync:mods <mods-repo-dir>...
// This repository is public and the mod repositories are private: only what is already public on the
// Steam Workshop is copied. An item is included only when Steam's public API can see it.
import { cpSync, existsSync, globSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const GAMES = { 3167020: 'duckov', 4348910: 'probably-stolen', 105600: 'terraria', 1281930: 'terraria', 250900: 'isaac' };
const repos = process.argv.slice(2);
if (repos.length === 0) throw new Error('Usage: pnpm run sync:mods <mods-repo-dir>...');

// Most mods describe their item in workshop/workshop.json. The Terraria mods use workshop/titles.json: the same
// facts under other keys, no visibility field, and screenshots that are only the files in workshop/screenshots.
const readItem = (repo, file) => {
  const dir = path.join(repo, path.dirname(file));
  const data = JSON.parse(readFileSync(path.join(repo, file), 'utf8'));
  if (path.basename(file) === 'workshop.json') return { dir, data };
  const languages = Object.fromEntries(
    Object.entries(data.titles).map(([key, title]) => [key, { title, description: data.descriptions[key] }]),
  );
  const screenshots = globSync('screenshots/*.{png,jpg,gif}', { cwd: dir }).sort();
  return { dir, data: { ...data, languages, screenshots, visibility: 'public' } };
};

const found = repos.flatMap((repo) =>
  globSync(['**/workshop.json', '**/workshop/titles.json'], {
    cwd: repo,
    exclude: (p) => /(^|\/)(node_modules|bin|obj|artifacts)$/.test(p),
  }).map((file) => readItem(repo, file)),
);
const candidates = found.filter((m) => Number(m.data.publishedFileId) > 0 && m.data.visibility === 'public');

const form = new URLSearchParams({ itemcount: String(candidates.length) });
candidates.forEach((m, i) => form.set(`publishedfileids[${i}]`, m.data.publishedFileId));
const response = await fetch('https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/', {
  method: 'POST',
  body: form,
});
if (!response.ok) throw new Error(`Steam API: HTTP ${response.status}`);
const live = new Map(
  (await response.json()).response.publishedfiledetails
    .filter((d) => d.result === 1 && d.visibility === 0 && !d.banned)
    .map((d) => [d.publishedfileid, d]),
);
if (live.size === 0) throw new Error('Steam reports no public item; keeping the existing content.');

// First prose paragraph of a BBCode description, without the contact line at the top.
const summaryOf = (dir, file) =>
  readFileSync(path.join(dir, file), 'utf8')
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\[\/?[^\]]+\]/g, '').trim())
    .find((p) => p && !/^QQ/.test(p) && !/^(功能|Features)$/.test(p)) ?? '';

// Read before the content is cleared, to report mods that this run drops.
const previous = globSync('src/content/mods/*.json').map((file) => JSON.parse(readFileSync(file, 'utf8')).workshopId);

rmSync('src/content/mods', { recursive: true, force: true });
rmSync('src/assets/mods', { recursive: true, force: true });
mkdirSync('src/content/mods', { recursive: true });

for (const { dir, data } of candidates) {
  const id = String(data.publishedFileId);
  const item = live.get(id);
  if (!item) continue;
  const slug = path.basename(path.dirname(dir)).toLowerCase().replaceAll('.', '-');
  const assets = path.join('src/assets/mods', slug);
  if (existsSync(`src/content/mods/${slug}.json`)) throw new Error(`Two mods share the name "${slug}": ${dir}`);
  mkdirSync(assets, { recursive: true });
  cpSync(path.join(dir, 'preview.png'), path.join(assets, 'preview.png'));
  // Only the screenshots the Workshop upload uses; the folder may also hold superseded ones.
  const screenshots = (data.screenshots ?? []).map((file) => path.basename(file));
  (data.screenshots ?? []).forEach((file, i) => cpSync(path.join(dir, file), path.join(assets, screenshots[i])));
  const lang = (key) => ({
    title: data.languages[key].title,
    summary: summaryOf(dir, data.languages[key].description),
  });
  const entry = {
    game: GAMES[data.appId],
    workshopId: id,
    publishedAt: new Date(item.time_created * 1000).toISOString().slice(0, 10),
    zh: lang('schinese'),
    en: lang('english'),
    preview: `../../assets/mods/${slug}/preview.png`,
    screenshots: screenshots.map((f) => `../../assets/mods/${slug}/${f}`),
  };
  if (!entry.game) throw new Error(`Unknown appId ${data.appId} in ${dir}`);
  writeFileSync(`src/content/mods/${slug}.json`, `${JSON.stringify(entry, null, 2)}\n`);
}
console.log(`Wrote ${readdirSync('src/content/mods').length} mods (${candidates.length} candidates).`);
const dropped = previous.filter((id) => !live.has(id));
if (dropped.length) console.warn(`Dropped since the last run, check these: ${dropped.join(', ')}`);
