import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

// TODO: set your real domain
export default defineConfig({
  site: 'https://francisrobles.dev',
  integrations: [mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false }, // hides the Astro toolbar at the bottom of the page while developing
});
