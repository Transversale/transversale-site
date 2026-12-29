// Icônes des activités (À propos › Nos activités) : Material Symbols Outlined (Google, Apache 2.0), police auto-hébergée à ligatures.
// Nola tape le nom de l'icône dans Pages CMS (catalogue : https://fonts.google.com/icons, ex. « music_note ») ; ce nom est le texte même que la police transforme en glyphe.
// La liste des noms valides (material-symbols-names.json) ne sert qu'au build : un nom vide ou inconnu retombe sur l'icône générique au lieu d'afficher le texte brut.
import names from './material-symbols-names.json' with { type: 'json' };

/** Icône affichée quand le nom est vide ou n'existe pas dans la police. */
export const FALLBACK_ICON = 'category';

const known = new Set<string>(names);

/** Nom d'icône à afficher : celui saisi (espaces, casse et « - » ou espace pour « _ » tolérés), sinon l'icône générique. */
export function activityIcon(input: string | undefined | null): string {
  const slug = (input ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  return known.has(slug) ? slug : FALLBACK_ICON;
}
