
import { Program, Principle, Stat, Testimonial, PricingTier } from './types';

// Live Legacy Athlete app — members open this for workout tracking, progress
// charts, and coach communication. External to this site (separate Firebase app).
export const ATHLETE_APP_URL = 'https://fitness-app-7e42f.web.app/';

export const PROGRAMS: Program[] = [
  {
    id: '01',
    title: 'THE SESSION',
    category: '90 Minutes',
    description: 'Athletes join a small group training session led by our coaching staff. 90 minutes of focused work — 30 minutes of athletic performance training, then 60 minutes of basketball skills and games.',
    benefits: ['Small Group Setting', 'Expert Coaching', 'Structured Plan'],
    image: '/images/013A5807-45.jpg'
  },
  {
    id: '02',
    title: 'THE WORK',
    category: 'Skill + Movement',
    description: 'We combine fundamental basketball skill work with athletic movement training. You get a complete picture of how we build total athletes.',
    benefits: ['Skill Development', 'Athletic Movement', 'Clear Feedback'],
    image: '/images/013A5892-56.jpg'
  },
  {
    id: '03',
    title: 'THE ENVIRONMENT',
    category: 'No Pressure',
    description: 'There is no testing day, no pressure, and no tryouts. We coach first and evaluate naturally through training.',
    benefits: ['No Tryouts', 'Natural Evaluation', ' Supportive Environment'],
    image: '/images/013A5924-58.jpg'
  }
];

export const ROADMAP_STEPS = [
  {
    phase: "01",
    title: "THE SESSION",
    description: "Complete your first 90-minute coached session. Experience the environment and the work firsthand.",
    tag: "Day 1"
  },
  {
    phase: "02",
    title: "RECOMMENDATION",
    description: "After training, we’ll recommend the best path forward based on age, level, and goals. No guessing.",
    tag: "Post-Session"
  },
  {
    phase: "03",
    title: "THE PATH",
    description: "Choose the option that makes the most sense. Most athletes train 2–3 times per week to see real results.",
    tag: "Day 2+"
  },
  {
    phase: "04",
    title: "CONSISTENCY",
    description: "Start your routine. No contracts, just commitment to the process.",
    tag: "Ongoing"
  }
];

export const PRINCIPLES: Principle[] = [
  {
    id: 1,
    title: "TOTAL ATHLETE",
    quote: "Foundation first.",
    description: "We don't just coach a shot; we build the athlete. We focus on everything from your physical health to your mental strength."
  },
  {
    id: 2,
    title: "PURE FOCUS",
    quote: "Small wins, big results.",
    description: "Excellence is found in the details. We focus on the small habits that others ignore to give you a massive edge."
  },
  {
    id: 3,
    title: "SMART PLAY",
    quote: "Outthink, outplay.",
    description: "Skills are nothing without the IQ to use them. We train you to deconstruct defense and lead your team."
  }
];

export const STATS: Stat[] = [
  { label: 'Athletes Trained', value: 100, suffix: '+' },
  { label: 'Sessions Coached', value: 1000, suffix: '+' },
  { label: 'Years Experience', value: 20, suffix: '+' }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: "Matt V.",
    role: "Parent",
    content: "Coach Mark has taught my son the fundamentals and built his confidence by strengthening his body. The results are easy to see.",
  },
  {
    id: 2,
    // No attribution provided yet — card renders without a byline.
    name: "",
    role: "",
    content: "The Legacy program not only focuses on building skills, but sharpening mental fortitude and problem solving. The practice translates to the game seamlessly.",
  },
  {
    id: 3,
    name: "Gaynor P.",
    role: "Parent",
    content: "Coach Mark and his program has been a gamechanger for our son. He has helped Avery develop better ball handling skills and build his confidence on the court. Most importantly — Avery is working hard and having fun every step of the way. We can't thank Mark enough for the time and positive energy he has poured into our son.",
  },
  {
    // Client brief 2026-08-25. Supplied as quoted fragments joined by narrative
    // connectors ("ensuring that…", "Ultimately…"); rendered here as one continuous
    // quote, keeping every substantive word of the parent's own wording.
    id: 4,
    name: "Charlie C.",
    role: "Parent",
    content: "What really separates Mark from other trainers is his knowledge of the game and his ability to teach that to the kids. He teaches them moves based on situations they're actually going to see in the game — they're learning how to think and influence and read and react instead of just memorizing moves. He's teaching them how to read the game, make decisions, and become better basketball players, and that's why we've continued training with him.",
  }
];

// ─── 12-Week In-Season Refinement ─────────────────────────────────────────────
// Dec 7, 2026 – Mar 7, 2027 (start moved from Nov 30 at Mark's request, 2026-12-03).
// Client briefs 2026-11-25 (program) and 2026-11-28 (pricing): one pay-in-full
// package, four training frequencies, lead with 2x. The window spans 13 calendar
// weeks; the Dec 21–27 off week lives in Firestore `schedule_meta/in_season.closures`,
// leaving exactly 12 training dates per weekday. Sales stay closed unless that doc's
// `salesOpen` is true (owner sign-off).
// Dates and prices MUST stay in sync with IN_SEASON_WINDOW / PLAN_PRICES_CENTS in
// functions/src/index.ts — the server recalculates the charge.
export const IN_SEASON_NAME = '12-Week In-Season Refinement';
export const IN_SEASON_DATES = 'Dec 7, 2026 – Mar 7, 2027';
export const IN_SEASON_DATES_SHORT = 'Dec 7 – Mar 7';
export const IN_SEASON_START_ISO = '2026-12-07';
export const IN_SEASON_END_ISO = '2027-03-07';
/** First session (Monday Dec 7, 5:30 PM Chicago) — drives the hero countdown. */
export const IN_SEASON_KICKOFF = new Date('2026-12-07T17:30:00-06:00');

export type TrainingDayId = 'mon' | 'tue' | 'thu' | 'sat';

/** One recurring session time. Ids look like "mon-1730" (day + 24h start). */
export interface TrainingSlot {
  id: string;
  day: TrainingDayId;
  time: string;
}

export interface TrainingDay {
  id: TrainingDayId;
  label: string;
  short: string;
  /** JS weekday, 0 = Sunday. */
  weekday: number;
  slots: TrainingSlot[];
}

const slot = (day: TrainingDayId, hhmm: string, time: string): TrainingSlot => ({ id: `${day}-${hhmm}`, day, time });

// Basketball skills schedule, Chicago time. Mon/Tue/Thu 6:30–8:00 PM and Sat
// 9:00–10:30 AM (brief 2026-11-25); the 5:30–7:00 PM slot was added back on
// Mon/Tue/Thu at Mark's request 2026-12-01. Parents pick one time per chosen day.
// Keep in sync with the bookable schedule (Firestore `schedule_templates`,
// DEFAULT_SCHEDULE + IN_SEASON_SLOTS in functions, admin/seed.ts, Programs.tsx).
export const IN_SEASON_DAYS: TrainingDay[] = [
  { id: 'mon', label: 'Monday', short: 'Mon', weekday: 1, slots: [slot('mon', '1730', '5:30–7:00 PM'), slot('mon', '1830', '6:30–8:00 PM')] },
  { id: 'tue', label: 'Tuesday', short: 'Tue', weekday: 2, slots: [slot('tue', '1730', '5:30–7:00 PM'), slot('tue', '1830', '6:30–8:00 PM')] },
  { id: 'thu', label: 'Thursday', short: 'Thu', weekday: 4, slots: [slot('thu', '1730', '5:30–7:00 PM'), slot('thu', '1830', '6:30–8:00 PM')] },
  { id: 'sat', label: 'Saturday', short: 'Sat', weekday: 6, slots: [slot('sat', '0900', '9:00–10:30 AM')] },
];

export const IN_SEASON_SLOTS: TrainingSlot[] = IN_SEASON_DAYS.flatMap((d) => d.slots);
export const slotById = (id: string) => IN_SEASON_SLOTS.find((s) => s.id === id);
export const dayById = (id: TrainingDayId) => IN_SEASON_DAYS.find((d) => d.id === id)!;

// ─── Gym location ─────────────────────────────────────────────────────────────
// Shown in the Location section and next to every sign-up (Mark, 2026-12-01:
// "so people know where we are right away").
export const GYM_LOCATION = {
  street: '1338 W. Cermak Ave',
  city: 'Chicago, IL 60608',
  neighborhood: 'Pilsen',
  entrance: 'Located in the lot, inside the black door facing the street.',
  parking: 'The lot is for pick-up and drop-off only. Street parking is available on Loomis Ave and 21st Street.',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=1338+W+Cermak+Ave+Chicago+IL+60608',
};

export interface InSeasonTier {
  id: string;
  perWeek: number;
  frequency: string;
  visits: number;
  hours: number;
  priceCents: number;
  /** Monthly membership at the same weekly frequency — savings compare the package
   *  with three of these payments, exactly as the brief specifies. */
  monthlyCompare: number;
  featured?: boolean;
}

export const IN_SEASON_TIERS: InSeasonTier[] = [
  { id: 'inseason-1x', perWeek: 1, frequency: '1x per week', visits: 12, hours: 18, priceCents: 47900, monthlyCompare: 179 },
  { id: 'inseason-2x', perWeek: 2, frequency: '2x per week', visits: 24, hours: 36, priceCents: 67900, monthlyCompare: 259, featured: true },
  { id: 'inseason-3x', perWeek: 3, frequency: '3x per week', visits: 36, hours: 54, priceCents: 79900, monthlyCompare: 309 },
  { id: 'inseason-4x', perWeek: 4, frequency: '4x per week', visits: 48, hours: 72, priceCents: 92900, monthlyCompare: 359 },
];

export const IN_SEASON_INCLUDED = [
  'Every 90-minute visit combines coached basketball skills with movement, strength and conditioning',
  'Starting assessment and week-12 retest, built into your session count',
  'Short parent progress summary',
  'At-home work in the Legacy app',
];

export const isInSeasonPlanId = (id: string) => IN_SEASON_TIERS.some((t) => t.id === id);
export const inSeasonPrice = (t: InSeasonTier) => t.priceCents / 100;
export const inSeasonPerVisit = (t: InSeasonTier) => (t.priceCents / 100 / t.visits).toFixed(2);
export const inSeasonSavings = (t: InSeasonTier) => t.monthlyCompare * 3 - t.priceCents / 100;

// ─── Holiday Camps ────────────────────────────────────────────────────────────
// Client-provided list (brief, 2026-07-28), aligned to 2026–2027 CPS holidays and
// breaks. Every date shares the flat-rate 'end-summer-camp' plan. Past dates drop
// off the site automatically (see upcomingCamps), so the list never goes stale.
// Camps through Thanksgiving were removed per the 2026-11-25 brief.
export interface HolidayCamp {
  id: string;
  name: string;
  /** Display string, matches the client brief exactly. */
  date: string;
  /** Chicago calendar date, YYYY-MM-DD. */
  isoDate: string;
}

export const HOLIDAY_CAMPS: HolidayCamp[] = [
  { id: 'winter-break', name: 'Winter Break Camp', date: 'Monday, December 21, 2026', isoDate: '2026-12-21' },
  { id: 'mlk-day', name: 'Martin Luther King Jr. Day Camp', date: 'Monday, January 18, 2027', isoDate: '2027-01-18' },
  { id: 'presidents-day', name: "Presidents' Day Camp", date: 'Monday, February 15, 2027', isoDate: '2027-02-15' },
  { id: 'spring-break', name: 'Spring Break Camp', date: 'Monday, March 22, 2027', isoDate: '2027-03-22' },
  { id: 'parent-teacher-apr', name: 'Parent-Teacher Conference Camp', date: 'Monday, April 12, 2027', isoDate: '2027-04-12' },
  { id: 'memorial-day', name: 'Memorial Day Camp', date: 'Monday, May 31, 2027', isoDate: '2027-05-31' },
];

/** Today's calendar date in Chicago, YYYY-MM-DD. */
export const chicagoIsoDate = (now: Date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/** Camps from today onward (Chicago time). */
export const upcomingCamps = (now: Date = new Date()) => {
  const today = chicagoIsoDate(now);
  return HOLIDAY_CAMPS.filter((c) => c.isoDate >= today);
};

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'drop-in',
    name: 'DROP-IN',
    price: '22.50',
    originalPrice: '45',
    description: 'Limited Time: 50% Off First Session',
    features: [
      '90-Minute Coached Session',
      'Pay Per Visit',
      'No Commitment Required'
    ],
    recommended: false,
    cta: 'Book Session'
  },
  {
    id: '1x-week',
    name: '1X / WEEK',
    price: '179',
    description: '$45/session',
    features: [
      '1 Session Per Week',
      'Billed Monthly'
    ],
    recommended: false,
    cta: 'Subscribe'
  },
  {
    id: '2x-week',
    name: '2X / WEEK',
    price: '259',
    description: '$32/session',
    features: [
      '2 Sessions Per Week',
      'Billed Monthly'
    ],
    recommended: true,
    cta: 'Subscribe'
  },
  {
    id: '3x-week',
    name: '3X / WEEK',
    price: '309',
    description: '$26/session',
    features: [
      '3 Sessions Per Week',
      'Billed Monthly'
    ],
    recommended: false,
    cta: 'Subscribe'
  },
  {
    id: '4x-week',
    name: '4X / WEEK',
    price: '359',
    description: '$22/session',
    features: [
      '4 Sessions Per Week',
      'Billed Monthly'
    ],
    recommended: false,
    cta: 'Subscribe'
  },
  // PERFORMANCE SOLO retired 2026-08-25 alongside the checkout add-on — it was the
  // same product sold standalone ("Performance Add-on Only"). Hidden in Firestore
  // rather than deleted, so historical purchases still resolve their plan name.
  {
    id: 'end-summer-camp',
    name: 'HOLIDAY CAMP',
    price: '65',
    description: 'Single-day training • 9AM–12PM • Pick a date above',
    features: [
      'One-Day Camp (3 Hours Training)',
      'Skill + Performance Training',
      'All Levels Welcome'
    ],
    recommended: false,
    cta: 'RSVP'
  },
  // Fall 3v3 League and the 8-week Preseason bundle were retired 2026-11-25 (3v3 prep
  // removed site-wide; spring 3v3 league to be added later).

  // In-Season package variants, exposed as purchasable plans so the checkout can
  // resolve them by id (without these it falls back to the wrong plan and shows a
  // wrong base price). Derived from IN_SEASON_TIERS so the two can't drift apart.
  // Checkout only accepts them with training days picked in the In-Season section.
  ...IN_SEASON_TIERS.map((t): PricingTier => ({
    id: t.id,
    name: `12-WEEK IN-SEASON · ${t.frequency.toUpperCase()}`,
    price: String(inSeasonPrice(t)),
    description: `${t.visits} coached sessions · ${t.hours} hours · ${IN_SEASON_DATES}`,
    features: IN_SEASON_INCLUDED,
    recommended: false,
    cta: `Choose ${t.frequency}`,
  })),
];

