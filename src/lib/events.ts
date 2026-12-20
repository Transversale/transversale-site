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

/** Un événement reste visible jusqu'à la fin de son dernier jour (inclus). */
export function isUpcoming(event: Dated, now: Date = new Date()): boolean {
  const last = dayString(event.endDate ?? event.date);
  return last >= todayInBrussels(now);
}

/** Événements à venir, du plus proche au plus lointain. Les dates passées sont retirées au build. */
export function upcoming<T extends { data: Dated }>(events: T[], now: Date = new Date()): T[] {
  return events
    .filter((e) => isUpcoming(e.data, now))
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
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
