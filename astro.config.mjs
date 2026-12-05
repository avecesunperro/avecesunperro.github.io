import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio: piensaensupienso.es (en GitHub Pages, SITE_URL lo pone el flujo de publicación).
export default defineConfig({
  site: process.env.SITE_URL || 'https://piensaensupienso.es',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: page => !page.includes('/gracias') && !page.includes('/portada-b') && !page.includes('/propuesta-') })],
});
