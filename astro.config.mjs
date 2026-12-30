import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://minimod7go.hagicode.com',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
