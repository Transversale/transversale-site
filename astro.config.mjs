// @ts-check
import { defineConfig } from 'astro/config';

// URL publique du site : l'UNIQUE endroit à changer pour basculer de la démo vers le domaine définitif
// (https://transversale.be). Elle alimente les liens canoniques, og:url, les URL absolues des cartes de partage
// (og:image), sitemap.xml et robots.txt. Surcharge possible sans toucher au code : `SITE_URL=https://… npm run build`.
// (Le domaine personnalisé de GitHub Pages se règle de son côté, dans les réglages du dépôt.)
const SITE_URL = process.env.SITE_URL ?? 'https://transversale.aubuscule.com';

// Sortie 100 % statique (dist/), publiée par GitHub Pages (.github/workflows/deploy-pages.yml).
export default defineConfig({
  output: 'static',
  site: SITE_URL,
  trailingSlash: 'always',
  build: { format: 'directory' },
});
