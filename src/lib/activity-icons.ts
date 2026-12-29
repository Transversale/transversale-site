// Jeu d'icônes des activités (À propos › Nos activités) : la clé est ce qu'on écrit dans about.json,
// le libellé est ce que Nola voit dans Pages CMS (.pages.yml en reprend la liste ; un test les garde synchronisés).
// Le dessin de chaque icône est dans src/components/ActivityIcon.astro.
export const ACTIVITY_ICONS = [
  { value: 'creation', label: 'Création artistique (notes de musique)' },
  { value: 'mediation', label: 'Médiation (deux cercles qui se rejoignent)' },
  { value: 'ateliers', label: 'Ateliers et stages (groupe de personnes)' },
  { value: 'evenements', label: 'Événements (scène et étoile)' },
  { value: 'gestion', label: 'Gestion de projets (dossier coché)' },
  { value: 'expertise', label: 'Expertise (boussole)' },
] as const;

export type ActivityIconKey = (typeof ACTIVITY_ICONS)[number]['value'];

export const ACTIVITY_ICON_KEYS = ACTIVITY_ICONS.map((i) => i.value) as [ActivityIconKey, ...ActivityIconKey[]];

/** Icône d'une activité : celle choisie, sinon, à défaut, celle de sa place (les six premières activités, comme avant) ; au-delà, aucune. */
export function activityIcon(icon: string | undefined, index: number): ActivityIconKey | undefined {
  if (icon && (ACTIVITY_ICON_KEYS as string[]).includes(icon)) return icon as ActivityIconKey;
  return ACTIVITY_ICON_KEYS[index];
}
