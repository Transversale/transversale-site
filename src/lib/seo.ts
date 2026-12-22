// Helpers SEO purs (testables avec `node --test`, sans le runtime Astro).

/** Longueur visée pour <meta name="description"> : au-delà, Google tronque l'extrait. */
export const DESCRIPTION_MAX = 160;

/**
 * Ramène un texte du CMS à une description de longueur raisonnable, sans rien ajouter :
 * on coupe à la fin de la dernière phrase qui tient, sinon au dernier mot, avec « … ».
 */
export function metaDescription(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max);
  const sentence = head.match(/^(.{60,}?[.!?])(?=\s|$)(?!.*[.!?]\s)/s);
  if (sentence) return sentence[1].trim();
  const cut = head.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.\-–—]+$/, '')}…`;
}
