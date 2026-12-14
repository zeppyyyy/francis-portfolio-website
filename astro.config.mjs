import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

// The local admin (Keystatic) is loaded only when ADMIN=1, i.e. `npm run admin`. It is never part of the
// deployed site: a normal `npm run build` stays 100% static with no admin routes.
const admin = process.env.ADMIN === '1';
const adminIntegrations = admin
  ? [(await import('@astrojs/react')).default(), (await import('@keystatic/astro')).default()]
  : [];

// TODO: set your real domain
export default defineConfig({
  site: 'https://francisrobles.dev',
  integrations: [mdx(), sitemap(), ...adminIntegrations],
  vite: { plugins: [tailwindcss()] },
  devToolbar: { enabled: false }, // hides the Astro toolbar at the bottom of the page while developing
});
