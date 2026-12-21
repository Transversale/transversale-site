// Navigation principale : un mot, une page.
export const NAV = [
  { label: 'Accueil', href: '/' },
  { label: 'Agenda', href: '/agenda/' },
  { label: 'Projets', href: '/projets/' },
  { label: 'Actualités', href: '/actualites/' },
  { label: 'À propos', href: '/a-propos/' },
] as const;

/** Le lien « actuel » : l'accueil seulement sur « / », les autres sur leur dossier. */
export function isCurrent(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname.startsWith(href);
}
