// Page Agenda : range les événements en « à venir » et « passés » selon l'heure du visiteur (Bruxelles), pas celle du build.
// Rien n'est retiré : les lignes changent seulement de section. Même règle que le build (splitByTime, src/lib/events.ts).
import { splitByTime } from '../lib/events.ts';

const section = (name: string) => document.querySelector<HTMLElement>(`[data-agenda="${name}"]`);
const upcomingSection = section('upcoming');
const pastSection = section('past');
const upcomingList = upcomingSection?.querySelector<HTMLOListElement>('.date-list');
const pastList = pastSection?.querySelector<HTMLOListElement>('.date-list');

if (upcomingSection && pastSection && upcomingList && pastList) {
  const rows = [...document.querySelectorAll<HTMLLIElement>('li[data-last]')];
  const { upcoming, past } = splitByTime(rows, (li) => ({ start: li.dataset.start ?? '', last: li.dataset.last ?? '' }));
  upcomingList.append(...upcoming);
  pastList.append(...past);
  upcomingList.hidden = upcoming.length === 0;
  upcomingSection.querySelector<HTMLElement>('[data-agenda-lead]')!.hidden = upcoming.length === 0;
  upcomingSection.querySelector<HTMLElement>('[data-agenda-empty]')!.hidden = upcoming.length > 0;
  pastSection.hidden = past.length === 0;
}
