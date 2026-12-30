// Fails the build when dist/ is missing a page or has a broken internal link. Run after `astro build`.
import { existsSync, globSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const mods = readdirSync('src/content/mods').map((file) => file.replace(/\.json$/, ''));
const problems = [];
for (const prefix of ['', 'en/']) {
  for (const page of ['', 'mods/', 'gallery/', 'about/', ...mods.map((id) => `mods/${id}/`)]) {
    if (!existsSync(`dist/${prefix}${page}index.html`)) problems.push(`missing page /${prefix}${page}`);
  }
}
for (const file of globSync('dist/**/*.html')) {
  for (const [, link] of readFileSync(file, 'utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const target = path.join('dist', link, link.endsWith('/') ? 'index.html' : '');
    if (!existsSync(target)) problems.push(`${file}: broken link ${link}`);
  }
}
if (mods.length === 0) problems.push('no mods in src/content/mods');
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Verified ${mods.length} mods in 2 languages.`);
