// Fails the build when dist/ is missing a page or has a broken internal link. Run after `astro build`.
import { existsSync, globSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const mods = readdirSync('src/content/mods').map((file) => file.replace(/\.json$/, ''));
const wikis = readdirSync('src/content/wiki');
// A wiki without a mod must say it is unreleased, so that a mistyped id still fails.
const previews = wikis.filter(
  (id) => !mods.includes(id) && /^unreleased: true$/m.test(readFileSync(`src/content/wiki/${id}/zh.md`, 'utf8')),
);
const problems = [];
for (const prefix of ['', 'en/']) {
  for (const page of ['', 'mods/', 'gallery/', 'about/', ...mods.map((id) => `mods/${id}/`), ...previews.map((id) => `wiki/${id}/`)]) {
    if (!existsSync(`dist/${prefix}${page}index.html`)) problems.push(`missing page /${prefix}${page}`);
  }
}
for (const file of globSync('dist/**/*.html')) {
  for (const [, link] of readFileSync(file, 'utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const target = path.join('dist', link, link.endsWith('/') ? 'index.html' : '');
    if (!existsSync(target)) problems.push(`${file}: broken link ${link}`);
  }
}
// Pictures on our pages are AVIF, to save traffic. The favicon and og:image stay PNG.
for (const file of globSync('dist/**/*.html')) {
  for (const [, src] of readFileSync(file, 'utf8').matchAll(/<img\b[^>]*?\ssrc="([^"]+\.(?:png|jpe?g|gif|webp))"/g)) {
    // HagiLight's footer avatar comes from the package as WebP; it is no larger than its AVIF.
    if (!src.startsWith('/_astro/avatar.')) problems.push(`${file}: not AVIF: ${src}`);
  }
}
// Every listed mod has a wiki: a pair of pages with the same three sections.
const SECTIONS = { zh: ['功能', '使用方法', '常见问题'], en: ['Features', 'How to use', 'FAQ'] };
for (const id of mods) if (!wikis.includes(id)) problems.push(`mod without a wiki: ${id}`);
for (const id of wikis) {
  if (!mods.includes(id) && !previews.includes(id)) problems.push(`wiki for an unknown mod: ${id}`);
  for (const [locale, sections] of Object.entries(SECTIONS)) {
    const file = `src/content/wiki/${id}/${locale}.md`;
    const found = existsSync(file) ? [...readFileSync(file, 'utf8').matchAll(/^## (.+)$/gm)].map((m) => m[1]) : [];
    if (found.join() !== sections.join()) problems.push(`${file}: needs the sections ${sections.join(', ')}`);
  }
}
if (mods.length === 0) problems.push('no mods in src/content/mods');
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Verified ${mods.length} mods in 2 languages; ${wikis.length} have a wiki.`);
