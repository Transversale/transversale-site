// Corps Markdown d'un projet, prêt à afficher : les paragraphes encore marqués « TODO: … » sont retirés.
// Le HTML vient du rendu d'Astro (`entry.rendered.html`, produit au build par le chargeur de contenu).
import { isTodo } from './clean.ts';
import { typo } from './typo.ts';

/** Retire du HTML rendu les paragraphes (`<p>…</p>`) qui contiennent un TODO. */
export function withoutTodoParagraphs(html: string): string {
  return html.replace(/<p>([\s\S]*?)<\/p>\s*/g, (block, inner) => (isTodo(inner) ? '' : block));
}

/** Espaces insécables dans le texte des balises, sans toucher aux attributs ni aux URL. */
function typoHtml(html: string): string {
  return html.replace(/>([^<]+)</g, (_m, text) => `>${typo(text)}<`);
}

export function renderBody(entry: { rendered?: { html?: string } | null }): string {
  const html = entry.rendered?.html;
  return html ? typoHtml(withoutTodoParagraphs(html)).trim() : '';
}
