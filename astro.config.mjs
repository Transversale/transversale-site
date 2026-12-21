// @ts-check
import { defineConfig } from 'astro/config';

// Sortie 100 % statique (dist/), servie par Cloudflare Workers static assets.
export default defineConfig({
  output: 'static',
  site: 'https://transversale.be',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
