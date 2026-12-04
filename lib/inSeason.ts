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

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** 9, 0, 90 → "9:00–10:30 AM"; 11, 30, 90 → "11:30 AM–1:00 PM" */
export function formatTimeRange(h: number, m: number, duration: number): string {
  const part = (mins: number) => {
    const hh = Math.floor(mins / 60) % 24;
    return { text: `${((hh + 11) % 12) + 1}:${String(mins % 60).padStart(2, '0')}`, ap: hh < 12 ? 'AM' : 'PM' };
  };
  const a = part(h * 60 + m);
  const b = part(h * 60 + m + duration);
  return a.ap === b.ap ? `${a.text}–${b.text} ${b.ap}` : `${a.text} ${a.ap}–${b.text} ${b.ap}`;
}

interface OneOffSession { date: string; h: number; m: number; duration: number }

/** One-off sessions → "Mon, Tue & Wed 9:00–10:30 AM" (or "Mon 9:00–10:30 AM · Tue …" when times differ). */
export function formatExtraSessions(extras: OneOffSession[]): string {
  if (extras.length === 0) return '';
  const day = (iso: string) => WEEKDAY_SHORT[new Date(isoToUtc(iso)).getUTCDay()];
  const times = new Set(extras.map((e) => formatTimeRange(e.h, e.m, e.duration)));
  if (times.size === 1) {
    const names = extras.map((e) => day(e.date));
    const list = names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
    return `${list} ${[...times][0]}`;
  }
  return extras.map((e) => `${day(e.date)} ${formatTimeRange(e.h, e.m, e.duration)}`).join(' · ');
}

/**
 * The off-week line shown with the schedule and before payment, e.g.
 * "Off week Dec 21 – Dec 27: regular sessions pause. Extra sessions Mon, Tue & Wed 9:00–10:30 AM."
 */
export function offWeekNote(closures: string[], extras: OneOffSession[]): string {
  if (closures.length === 0) return '';
  const inOffWeek = extras.filter((e) => closures.includes(e.date));
  return `Off week ${formatClosures(closures)}: regular sessions pause.` +
    (inOffWeek.length ? ` Extra sessions ${formatExtraSessions(inOffWeek)}.` : '');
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
