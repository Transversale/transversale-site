// Rend scripts/og-default.html en src/assets/brand/og-default.jpg (1200×630).
// Outil ponctuel, hors du build : il demande Playwright (`npx playwright install chromium`), qui n'est pas une dépendance du projet.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const html = fileURLToPath(new URL('./og-default.html', import.meta.url));
const out = fileURLToPath(new URL('../src/assets/brand/og-default.jpg', import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(`file://${html}`);
await page.evaluate(() => document.fonts.ready);
const png = await page.screenshot({ type: 'png' });
await browser.close();
await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
console.log('écrit', out);
