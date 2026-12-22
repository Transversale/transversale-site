// Liens d'une fiche projet : aucune fiche ne doit être une impasse. Si l'éditrice n'a pas mis de lien
// « mailto: » (Contact), un bouton « Contact » vers l'adresse de l'asbl est ajouté automatiquement.

export interface ProjectLink {
  label: string;
  url: string;
}

export function projectLinks(links: ProjectLink[], email: string): ProjectLink[] {
  const hasContact = links.some((l) => /^mailto:/i.test(l.url.trim()));
  return hasContact ? links : [...links, { label: 'Contact', url: `mailto:${email}` }];
}
