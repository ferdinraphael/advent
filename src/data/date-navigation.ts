/** Publishing dates follow India Standard Time (Asia/Kolkata). */
export const FIRST_ADVENT_DAY = '2026-11-29';
export const LAST_PREPARED_DAY = '2026-12-13';

export function indiaDate(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}

// The site is statically generated; the release cutoff is the build date in India.
// The daily workflow rebuilds so fresh content appears as Advent progresses.
export const RELEASE_DATE = indiaDate();

export function isDateAvailable(date: string, availableDates: readonly string[], asOf: string = RELEASE_DATE): boolean {
  return date >= FIRST_ADVENT_DAY && date <= asOf && availableDates.includes(date);
}

export function dateHref(date: string, basePath: string = '/'): string {
  const base = `/${basePath.replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '');
  return `${base}/${date}/`;
}

export function dateLabel(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short', day: '2-digit', month: 'short', timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`)).replace(',', ' ·').toUpperCase();
}

export type CalendarMonth = { id: string; title: string; days: string[]; leadingEmptyCells: number };
export const previewMonths: CalendarMonth[] = [
  { id: '2026-11', title: 'November 2026',
    days: Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`),
    leadingEmptyCells: 0 },
  { id: '2026-12', title: 'December 2026',
    days: Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`),
    leadingEmptyCells: 2 },
];
