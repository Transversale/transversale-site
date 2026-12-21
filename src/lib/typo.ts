// Typographie française : logique pure (testable avec `node --test`).

const NBSP = ' ';

/**
 * Espaces insécables à la française :
 * - avant « ; : ! ? » (l'espace existante devient insécable) ;
 * - à l'intérieur des guillemets « » ;
 * - entre un nombre et « % » ou « € ».
 * Les `:` collés à un mot (« mailto:info@… », « https://… ») ne sont pas touchés.
 */
export function typo(text: string): string {
  return text
    .replace(/[   ]+([;:!?])/g, `${NBSP}$1`)
    .replace(/«[   ]*/g, `«${NBSP}`)
    .replace(/[   ]*»/g, `${NBSP}»`)
    .replace(/(\d)[  ]+(%|€)/g, `$1${NBSP}$2`);
}
