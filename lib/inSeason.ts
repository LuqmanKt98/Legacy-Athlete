import { IN_SEASON_DAYS, IN_SEASON_END_ISO, IN_SEASON_START_ISO, TrainingDayId } from '../constants';

const DAY_MS = 86_400_000;

const isoToUtc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/**
 * Every in-season date for one weekday, minus closures. Works on plain calendar
 * dates (YYYY-MM-DD, Chicago) stepped in UTC, so DST and the viewer's own time
 * zone can't shift a date. Must match seasonDatesFor in functions/src/index.ts.
 */
export function seasonDatesFor(weekday: number, closures: string[]): string[] {
  const out: string[] = [];
  const end = isoToUtc(IN_SEASON_END_ISO);
  for (let t = isoToUtc(IN_SEASON_START_ISO); t <= end; t += DAY_MS) {
    const d = new Date(t);
    if (d.getUTCDay() !== weekday) continue;
    const iso = d.toISOString().slice(0, 10);
    if (!closures.includes(iso)) out.push(iso);
  }
  return out;
}

/** "2026-12-07" → "Dec 7" */
export const formatIsoShort = (iso: string) =>
  new Date(isoToUtc(iso)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Keeps day ids in schedule order (Mon, Tue, Thu, Sat) regardless of click order. */
export const sortDayIds = (ids: TrainingDayId[]) =>
  IN_SEASON_DAYS.map((d) => d.id).filter((id) => ids.includes(id));

/** ["mon","thu"] → "Mon & Thu" */
export function formatDayList(ids: TrainingDayId[]): string {
  const names = sortDayIds(ids).map((id) => IN_SEASON_DAYS.find((d) => d.id === id)!.short);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}
