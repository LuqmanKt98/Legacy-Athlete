import { IN_SEASON_END_ISO, IN_SEASON_SLOTS, IN_SEASON_START_ISO, dayById, slotById } from '../constants';

const DAY_MS = 86_400_000;

const isoToUtc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/**
 * In-season dates for one weekday, minus closures, optionally only from `fromIso`
 * onward (the season is already under way, so a new buyer only gets what's left).
 * Works on plain calendar dates (YYYY-MM-DD, Chicago) stepped in UTC, so DST and
 * the viewer's own time zone can't shift a date.
 */
export function seasonDatesFor(weekday: number, closures: string[], fromIso?: string): string[] {
  const out: string[] = [];
  const end = isoToUtc(IN_SEASON_END_ISO);
  for (let t = isoToUtc(IN_SEASON_START_ISO); t <= end; t += DAY_MS) {
    const d = new Date(t);
    if (d.getUTCDay() !== weekday) continue;
    const iso = d.toISOString().slice(0, 10);
    if (closures.includes(iso)) continue;
    if (fromIso && iso < fromIso) continue;
    out.push(iso);
  }
  return out;
}

/** "2026-12-07" → "Dec 7" */
export const formatIsoShort = (iso: string) =>
  new Date(isoToUtc(iso)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Closure dates as a compact range: ["2026-12-21", …, "2026-12-27"] → "Dec 21 – Dec 27". */
export function formatClosures(closures: string[]): string {
  if (closures.length === 0) return '';
  const sorted = [...closures].sort();
  const first = formatIsoShort(sorted[0]);
  const last = formatIsoShort(sorted[sorted.length - 1]);
  return first === last ? first : `${first} – ${last}`;
}

/** Slot ids in schedule order (Mon → Sat, early → late), regardless of click order. */
export const sortSlotIds = (ids: string[]) => IN_SEASON_SLOTS.map((s) => s.id).filter((id) => ids.includes(id));

/** "mon-1730" → "Mon 5:30–7:00 PM" (long: "Monday 5:30–7:00 PM") */
export function formatSlot(id: string, long = false): string {
  const s = slotById(id);
  if (!s) return id;
  const d = dayById(s.day);
  return `${long ? d.label : d.short} ${s.time}`;
}

/** ["thu-1830","mon-1730"] → "Mon 5:30–7:00 PM · Thu 6:30–8:00 PM" */
export const formatSlotList = (ids: string[], long = false) =>
  sortSlotIds(ids).map((id) => formatSlot(id, long)).join(' · ');

/** ["thu-1830","mon-1730"] → "Mon & Thu" */
export function formatDayList(slotIds: string[]): string {
  const names = sortSlotIds(slotIds).map((id) => dayById(slotById(id)!.day).short);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

/** True when the picks are one known slot per day and exactly `perWeek` days. */
export function slotsValid(ids: string[] | undefined, perWeek: number): boolean {
  if (!ids || ids.length !== perWeek) return false;
  const slots = ids.map(slotById);
  if (slots.some((s) => !s)) return false;
  return new Set(slots.map((s) => s!.day)).size === perWeek;
}
