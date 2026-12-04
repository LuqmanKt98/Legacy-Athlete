import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

/**
 * Live owner settings for the 12-Week In-Season Refinement, stored in Firestore
 * `schedule_meta/in_season` (public read, admin write):
 *
 *   salesOpen   — package checkout is enabled. Stays false until Coach Mark signs off
 *                 on the closure calendar and cancellation/makeup terms (2026-11-28 brief).
 *   closures    — YYYY-MM-DD dates with no training (the off week). Removed from the
 *                 training dates shown before payment and from session booking.
 *   terms       — approved cancellation & makeup terms, shown before payment.
 *   taxIncluded — package price is the total charged (no sales tax added on top).
 *   extraSessions — one-off bookable sessions, e.g. the Christmas-week mornings
 *                 (Mark, 2026-12-03): { date: "YYYY-MM-DD", h, m, duration, focus }.
 *
 * The server reads the same doc and enforces salesOpen / taxIncluded itself, so this
 * hook only drives what parents see. Fails closed: no doc or a read error = sales closed.
 */
export interface ExtraSession {
  date: string;
  h: number;
  m: number;
  duration: number;
  focus: string;
}

export interface InSeasonConfig {
  salesOpen: boolean;
  closures: string[];
  terms: string;
  taxIncluded: boolean;
  extraSessions: ExtraSession[];
  loaded: boolean;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const parseExtraSessions = (raw: unknown): ExtraSession[] =>
  Array.isArray(raw)
    ? raw
        .filter((e: any) => e && typeof e.date === 'string' && ISO_DATE.test(e.date) && Number.isInteger(e.h) && Number.isInteger(e.m))
        .map((e: any) => ({
          date: e.date,
          h: e.h,
          m: e.m,
          duration: typeof e.duration === 'number' ? e.duration : 90,
          focus: typeof e.focus === 'string' && e.focus ? e.focus : 'Skills + Performance',
        }))
        .sort((a, b) => (a.date + String(a.h * 60 + a.m).padStart(4, '0')).localeCompare(b.date + String(b.h * 60 + b.m).padStart(4, '0')))
    : [];

// Local testing only: `?inseason=open` on the Vite dev server previews the open-sales
// UI. import.meta.env.DEV is false in production builds, so this compiles away — and
// the server still refuses checkout while the real flag is off.
const devForceOpen = () =>
  import.meta.env.DEV && new URLSearchParams(window.location.search).get('inseason') === 'open';

const DEFAULTS: InSeasonConfig = { salesOpen: false, closures: [], terms: '', taxIncluded: true, extraSessions: [], loaded: false };

export function useInSeasonConfig(): InSeasonConfig {
  const [config, setConfig] = useState<InSeasonConfig>(DEFAULTS);

  useEffect(
    () =>
      onSnapshot(
        doc(db, 'schedule_meta', 'in_season'),
        (snap) => {
          const d: any = snap.data() || {};
          setConfig({
            salesOpen: d.salesOpen === true || devForceOpen(),
            closures: Array.isArray(d.closures)
              ? d.closures.filter((x: unknown) => typeof x === 'string' && ISO_DATE.test(x))
              : [],
            terms: typeof d.terms === 'string' ? d.terms.trim() : '',
            taxIncluded: d.taxIncluded !== false,
            extraSessions: parseExtraSessions(d.extraSessions),
            loaded: true,
          });
        },
        (err) => {
          console.warn('[InSeason] config listener failed, keeping sales closed:', err);
          setConfig({ ...DEFAULTS, salesOpen: devForceOpen(), loaded: true });
        }
      ),
    []
  );

  return config;
}
