// Jeu d'icônes des activités (À propos › Nos activités) : la clé est ce qu'on écrit dans about.json,
// le libellé est le nom lisible affiché sur la page de référence /reference-icones/ (Nola y copie le slug dans Pages CMS).
// Le dessin de chaque icône est dans src/components/ActivityIcon.astro.
export const ACTIVITY_ICONS = [
  { value: 'creation', label: 'Création artistique' },
  { value: 'mediation', label: 'Médiation' },
  { value: 'ateliers', label: 'Ateliers et stages' },
  { value: 'evenements', label: 'Événements' },
  { value: 'gestion', label: 'Gestion de projets' },
  { value: 'expertise', label: 'Expertise' },
] as const;

export type ActivityIconKey = (typeof ACTIVITY_ICONS)[number]['value'];

export const ACTIVITY_ICON_KEYS = ACTIVITY_ICONS.map((i) => i.value) as [ActivityIconKey, ...ActivityIconKey[]];

/** Icône d'une activité : celle dont le slug est saisi, sinon, à défaut, celle de sa place (les six premières activités, comme avant) ; au-delà, aucune. */
export function activityIcon(icon: string | undefined, index: number): ActivityIconKey | undefined {
  // Slug saisi à la main : on tolère espaces et majuscules ; une faute de frappe retombe sur l'icône de la place.
  const slug = icon?.trim().toLowerCase();
  if (slug && (ACTIVITY_ICON_KEYS as string[]).includes(slug)) return slug as ActivityIconKey;
  return ACTIVITY_ICON_KEYS[index];
}
