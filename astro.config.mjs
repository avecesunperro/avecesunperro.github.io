import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio pendiente de elegir: definir SITE_URL al desplegar (por ejemplo en Netlify o Vercel).
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: page => !page.includes('/gracias') })],
});
