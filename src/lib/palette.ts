// Lit la palette brute dans src/styles/tokens.css : seule source des couleurs.
// Sert aux rares endroits où une valeur doit être écrite en dehors du CSS (meta theme-color).
import tokens from '../styles/tokens.css?raw';

function read(name: string): string {
  const m = tokens.match(new RegExp(`--palette-${name}:\\s*(#[0-9a-fA-F]{3,8})`));
  if (!m) throw new Error(`tokens.css : --palette-${name} introuvable`);
  return m[1];
}

export const palette = {
  prune: read('prune'),
  vermillon: read('vermillon'),
  orange: read('orange'),
  sarcelle: read('sarcelle'),
  blanc: read('blanc'),
};
