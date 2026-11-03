// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://judemiracle.com',
  trailingSlash: 'ignore',
  prefetch: false,
  image: {
    remotePatterns: [{ protocol: 'https', hostname: '**.graphassets.com' }],
  },
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
