// Logique pure (sans runtime Astro) : testable avec `node --test`.

const TZ = 'Europe/Brussels';

/** Date du jour au format AAAA-MM-JJ, dans le fuseau de Bruxelles. */
export function todayInBrussels(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Les dates du CMS sont des jours calendaires (minuit UTC) : on garde AAAA-MM-JJ. */
export function dayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

interface Dated {
  date: Date;
  endDate?: Date;
}

/** Dernier jour d'un événement (AAAA-MM-JJ) : `endDate` s'il y en a une, sinon `date`. */
export function lastDay(event: Dated): string {
  return dayString(event.endDate ?? event.date);
}

/** Un événement reste « à venir » jusqu'à la fin de son dernier jour (inclus). `today` : AAAA-MM-JJ. */
export function isUpcomingDay(last: string, today: string): boolean {
  return last >= today;
}

export function isUpcoming(event: Dated, now: Date = new Date()): boolean {
  return isUpcomingDay(lastDay(event), todayInBrussels(now));
}

/** Événements à venir, du plus proche au plus lointain. Les dates passées sont retirées au build. */
export function upcoming<T extends { data: Dated }>(events: T[], now: Date = new Date()): T[] {
  return events
    .filter((e) => isUpcoming(e.data, now))
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
}

/**
 * Sépare des éléments (entrées, lignes de la page…) en « à venir » (du plus proche au plus lointain) et « passés »
 * (du plus récent au plus ancien) selon `now`. Rien n'est retiré : tout élément est dans l'un des deux.
 * Même logique au build (Astro) et dans le navigateur (src/scripts/agenda-split.ts).
 * `span` donne le premier et le dernier jour (AAAA-MM-JJ).
 */
export function splitByTime<T>(
  items: T[],
  span: (item: T) => { start: string; last: string },
  now: Date = new Date(),
): { upcoming: T[]; past: T[] } {
  const today = todayInBrussels(now);
  const rows = items.map((item) => ({ item, ...span(item) }));
  const cmp = (a: { start: string }, b: { start: string }) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
  return {
    upcoming: rows.filter((r) => isUpcomingDay(r.last, today)).sort(cmp).map((r) => r.item),
    past: rows.filter((r) => !isUpcomingDay(r.last, today)).sort((a, b) => cmp(b, a)).map((r) => r.item),
  };
}

/** Actualités, de la plus récente à la plus ancienne. */
export function byDateDesc<T extends { data: { date: Date } }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

const fmt = new Intl.DateTimeFormat('fr-BE', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatDate(date: Date): string {
  return fmt.format(date);
}

/** « lundi 21 décembre 2026 » ou « du lundi 21 au mercredi 23 décembre 2026 » ; dateNote prime. */
export function formatEventDates(e: { date: Date; endDate?: Date; dateNote?: string }): string {
  if (e.dateNote) return e.dateNote;
  if (!e.endDate || dayString(e.endDate) === dayString(e.date)) return formatDate(e.date);
  return `du ${formatDate(e.date)} au ${formatDate(e.endDate)}`;
}

const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MONTHS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/**
 * Date en deux niveaux pour une carte : `big` (grand, ex. « 21–23 ») et `small` (ex. « décembre 2026 »).
 * dateNote (texte libre, ex. « mai 2027 ») prime ; « mois année » se découpe en deux niveaux.
 */
export function eventDateBlock(e: { date: Date; endDate?: Date; dateNote?: string }): { big: string; small: string } {
  if (e.dateNote) {
    const m = e.dateNote.trim().match(/^(\p{L}+)\s+(\d{4})$/u);
    return m ? { big: m[1], small: m[2] } : { big: e.dateNote.trim(), small: '' };
  }
  const d1 = e.date;
  const d2 = e.endDate && dayString(e.endDate) !== dayString(d1) ? e.endDate : undefined;
  const day = (d: Date) => String(d.getUTCDate());
  const month = (d: Date) => d.getUTCMonth();
  const year = (d: Date) => d.getUTCFullYear();
  if (!d2) return { big: day(d1), small: `${MONTHS_LONG[month(d1)]} ${year(d1)}` };
  if (month(d1) === month(d2) && year(d1) === year(d2)) {
    return { big: `${day(d1)}\u2013${day(d2)}`, small: `${MONTHS_LONG[month(d1)]} ${year(d1)}` };
  }
  return {
    big: `${day(d1)} ${MONTHS_SHORT[month(d1)]}\u2013${day(d2)} ${MONTHS_SHORT[month(d2)]}`,
    small: year(d1) === year(d2) ? String(year(d1)) : `${year(d1)}\u2013${year(d2)}`,
  };
}

export interface EventCandidate {
  id: string;
  /** Premier et dernier jour (AAAA-MM-JJ). */
  start: string;
  last: string;
  /** Case « à la une » de l'événement. */
  featured: boolean;
}

/**
 * Événement à montrer dans l'emplacement « à la une » de l'accueil, selon `now` : l'événement choisi (`chosenId`) tant qu'il
 * n'est pas passé ; sinon, parmi les événements encore à venir, le premier « à la une », à défaut le prochain. `null` si aucun.
 * Même logique au build et dans le navigateur (src/scripts/une-evenement.ts) : la page reste juste entre deux builds.
 */
export function pickFeaturedEvent(chosenId: string | undefined, candidates: EventCandidate[], now: Date = new Date()): string | null {
  const today = todayInBrussels(now);
  const alive = candidates.filter((c) => isUpcomingDay(c.last, today));
  const chosen = alive.find((c) => c.id === chosenId);
  if (chosen) return chosen.id;
  const next = [...alive].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  return (next.find((c) => c.featured) ?? next[0])?.id ?? null;
}
