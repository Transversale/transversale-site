// Les contenus encore à fournir sont marqués « TODO: … » dans src/content/ (voir le README).
// Ils ne doivent jamais apparaître sur le site : ces fonctions les écartent au rendu.
import { typo } from './typo.ts';

const TODO = /\bTODO\b/;

export function isTodo(value: string | undefined | null): boolean {
  return !!value && TODO.test(value);
}

/**
 * Texte prêt à afficher : retire une parenthèse « (TODO: …) » accolée à un texte réel
 * (« mai 2027 (TODO: date à confirmer) » → « mai 2027 »), renvoie undefined si du TODO reste
 * ou si le texte est vide. Applique la typographie française.
 */
export function shown(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const cleaned = value.replace(/\s*\([^)]*\bTODO\b[^)]*\)/g, '').trim();
  if (!cleaned || isTodo(cleaned)) return undefined;
  return typo(cleaned);
}

/** Écarte les entrées dont le titre est encore un TODO (actualités d'exemple, par exemple). */
export function withRealTitle<T extends { data: { title: string } }>(entries: T[]): T[] {
  return entries.filter((e) => !isTodo(e.data.title));
}
