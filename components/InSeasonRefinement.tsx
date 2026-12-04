import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Calendar, Users, Clock, ArrowRight, ShieldCheck, Lock } from 'lucide-react';
import {
  IN_SEASON_DATES,
  IN_SEASON_DAYS,
  IN_SEASON_INCLUDED,
  IN_SEASON_NAME,
  IN_SEASON_START_ISO,
  IN_SEASON_TIERS,
  chicagoIsoDate,
  dayById,
  inSeasonPerVisit,
  inSeasonPrice,
  inSeasonSavings,
  slotById,
} from '../constants';
import { useInSeasonConfig } from '../hooks/useInSeasonConfig';
import { formatIsoShort, formatSlotList, offWeekNote, seasonDatesFor, slotsValid, sortSlotIds } from '../lib/inSeason';
import { scrollToSection } from '../lib/scrollToSection';
import GymLocation from './GymLocation';

gsap.registerPlugin(ScrollTrigger);

interface InSeasonRefinementProps {
  /** Hands the chosen package, its receipt label and the recurring session slots
   *  (e.g. "mon-1730") to checkout. The server re-validates all three before
   *  creating a payment. */
  onEnroll: (planId: string, eventLabel: string, slots: string[]) => void;
}

const IL_TAX_RATE = 0.1025;
const money = (n: number) => `$${n.toFixed(2).replace(/\.00$/, '')}`;
/** The original package time for each day (6:30 PM weekdays, 9:00 AM Saturday). */
const defaultSlotFor = (dayIndex: number) => {
  const d = IN_SEASON_DAYS[dayIndex];
  return d.slots[d.slots.length - 1].id;
};
const dayOf = (slotId: string) => slotById(slotId)?.day;

const InSeasonRefinement: React.FC<InSeasonRefinementProps> = ({ onEnroll }) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const tiersRef = useRef<HTMLDivElement>(null);
  const daysRef = useRef<HTMLDivElement>(null);
  const config = useInSeasonConfig();

  // Lead with twice weekly (brief 2026-11-28).
  const [selectedId, setSelectedId] = useState(
    IN_SEASON_TIERS.find((t) => t.featured)?.id ?? IN_SEASON_TIERS[0].id
  );
  // One slot per chosen day, in the order they were picked.
  const [slots, setSlots] = useState<string[]>([]);

  const tier = IN_SEASON_TIERS.find((t) => t.id === selectedId) ?? IN_SEASON_TIERS[0];
  const allDays = tier.perWeek >= IN_SEASON_DAYS.length;
  const daysComplete = slotsValid(slots, tier.perWeek);

  const price = inSeasonPrice(tier);
  const tax = config.taxIncluded ? 0 : price * IL_TAX_RATE;
  const total = price + tax;
  const today = chicagoIsoDate();

  // Lower frequency keeps the earliest picks; 4x fills every day (6:30 / 9:00 by
  // default, times still changeable).
  useEffect(() => {
    setSlots((prev) => {
      let next = prev.slice(0, tier.perWeek);
      if (tier.perWeek >= IN_SEASON_DAYS.length) {
        IN_SEASON_DAYS.forEach((d, i) => {
          if (!next.some((id) => dayOf(id) === d.id)) next = [...next, defaultSlotFor(i)];
        });
      }
      return next;
    });
  }, [tier.perWeek]);

  // Slide only — never fade from opacity:0. This section is a jump target (hero CTA,
  // top banner, Quick Access), which can land past the ScrollTrigger point and leave
  // a faded element stuck invisible.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(sectionRef.current,
        { y: 40 },
        { y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 85%' } }
      );
      if (tiersRef.current) {
        gsap.fromTo(tiersRef.current.querySelectorAll('.tier-card'),
          { y: 24 },
          { y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: tiersRef.current, start: 'top 85%' } }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const chooseTier = (id: string) => {
    setSelectedId(id);
    // On phones the day picker sits below four stacked cards — bring it into view.
    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => daysRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  /** Pick a time: switches that day's time, adds a new day, or (tapping the
   *  selected time again) removes the day — unless 4x, which keeps every day. */
  const pickSlot = (id: string) => {
    const day = dayOf(id);
    setSlots((prev) => {
      if (prev.includes(id)) return allDays ? prev : prev.filter((x) => x !== id);
      const sameDay = prev.find((x) => dayOf(x) === day);
      if (sameDay) return prev.map((x) => (x === sameDay ? id : x));
      if (prev.length >= tier.perWeek) return prev;
      return [...prev, id];
    });
  };

  const handleCheckout = () => {
    if (!config.salesOpen || !daysComplete) return;
    onEnroll(tier.id, `${IN_SEASON_NAME} (${tier.frequency})`, sortSlotIds(slots));
    scrollToSection('payment');
  };

  const pickedDays = sortSlotIds(slots).map((id) => dayById(dayOf(id)!));
  const dateRows = pickedDays.map((d) => {
    const left = seasonDatesFor(d.weekday, config.closures, today);
    const full = seasonDatesFor(d.weekday, config.closures).length;
    return { d, left, passed: left.length < full };
  });
  const anyPassed = dateRows.some((r) => r.passed);
  const remaining = tier.perWeek - slots.length;

  return (
    <section
      id="in-season"
      ref={sectionRef}
      className="py-32 px-6 md:px-8 bg-black relative overflow-hidden border-t border-stone-900 scroll-mt-40"
    >
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-orange-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Intro */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 px-3.5 py-1.5 rounded-full mb-6">
            <Calendar className="w-3.5 h-3.5 text-orange-500" />
            <span className="text-[9px] font-bold text-orange-500 uppercase tracking-[0.25em]">{IN_SEASON_DATES}</span>
          </div>
          <h2 className="font-athletic text-5xl md:text-8xl mb-6 leading-none">
            12-WEEK <span className="whitespace-nowrap">IN-SEASON</span>{' '}
            <span className="bg-gradient-to-r from-orange-500 to-amber-400 text-transparent bg-clip-text">REFINEMENT</span>
          </h2>
          <p className="text-white text-lg md:text-2xl font-athletic mb-6">ONE PAY-IN-FULL PACKAGE. FOUR TRAINING FREQUENCIES.</p>
          <p className="text-stone-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Refine how you plant, change pace and finish through contact — and build the strength and
            endurance to repeat those moves late in games.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <span className="inline-flex items-center gap-2 border border-stone-800 px-4 py-2 rounded-sm text-[10px] uppercase tracking-widest text-stone-400">
              <Users className="w-3.5 h-3.5 text-orange-500" /> Ages 11–18
            </span>
            <span className="inline-flex items-center gap-2 border border-stone-800 px-4 py-2 rounded-sm text-[10px] uppercase tracking-widest text-stone-400">
              <Clock className="w-3.5 h-3.5 text-orange-500" /> 90-Minute Visits
            </span>
            <span className="inline-flex items-center gap-2 border border-stone-800 px-4 py-2 rounded-sm text-[10px] uppercase tracking-widest text-stone-400">
              <ShieldCheck className="w-3.5 h-3.5 text-orange-500" /> Pay Once · No Auto-Renewal
            </span>
          </div>
        </div>

        {/* Step 1 — frequency */}
        <div className="mb-14">
          <div className="flex items-start gap-4 mb-8">
            <span className="w-7 h-7 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">1</span>
            <div>
              <h3 className="font-athletic text-2xl md:text-3xl text-white uppercase">Choose Training Frequency</h3>
              <p className="text-stone-500 text-xs uppercase tracking-widest mt-1">
                How many times per week your athlete trains across the 12 weeks.
              </p>
            </div>
          </div>

          <div ref={tiersRef} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {IN_SEASON_TIERS.map((t) => {
              const active = t.id === selectedId;
              return (
                <div
                  key={t.id}
                  onClick={() => chooseTier(t.id)}
                  className={`tier-card cursor-pointer text-left p-7 rounded-sm border transition-all relative flex flex-col ${
                    active
                      ? 'border-orange-500 bg-orange-600/[0.07]'
                      : 'border-stone-800 hover:border-stone-700 bg-stone-900/20'
                  }`}
                >
                  {t.featured && (
                    <span className="absolute top-0 right-6 -translate-y-1/2 bg-orange-600 text-white text-[8px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-sm">
                      Coach&rsquo;s Pick
                    </span>
                  )}
                  {t.featured && (
                    <p className="text-orange-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Coach&rsquo;s pick · {t.frequency}</p>
                  )}
                  <h4 className="font-athletic text-3xl text-white uppercase">{t.frequency}</h4>
                  <p className="text-stone-400 text-xs uppercase tracking-widest mt-1 mb-6">
                    {t.visits} coached sessions · {t.hours} hours
                  </p>

                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-athletic text-5xl text-white">{money(inSeasonPrice(t))}</span>
                    <span className="text-stone-500 text-xs uppercase tracking-widest">total</span>
                  </div>
                  <p className="text-orange-400 text-[11px] uppercase tracking-widest mb-5">${inSeasonPerVisit(t)} per visit</p>

                  {t.featured && (
                    <p className="text-stone-300 text-sm leading-relaxed mb-5">
                      Build the move in one session. Practice using it against a defender in the next. Train your
                      footwork, strength and endurance so you can still finish strong late in games.
                    </p>
                  )}

                  <p className="text-emerald-400 text-xs leading-relaxed mb-6 border-t border-stone-800 pt-5">
                    Save {money(inSeasonSavings(t))} compared with three monthly payments of ${t.monthlyCompare}.
                    <span className="text-stone-500"> Pay once for the season.</span>
                  </p>

                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); chooseTier(t.id); }}
                    aria-pressed={active}
                    className={`mt-auto w-full py-3.5 rounded-sm text-[11px] font-bold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 ${
                      active ? 'bg-orange-600 text-white' : 'bg-white text-black hover:bg-orange-600 hover:text-white'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    Choose {t.frequency}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 mt-8">
            <button
              type="button"
              onClick={() => scrollToSection('pricing')}
              className="text-stone-300 hover:text-orange-500 text-[11px] uppercase tracking-[0.2em] font-bold inline-flex items-center gap-2 transition-colors"
            >
              View monthly memberships <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('assessment')}
              className="text-stone-300 hover:text-orange-500 text-[11px] uppercase tracking-[0.2em] font-bold inline-flex items-center gap-2 transition-colors"
            >
              New to Legacy? Book a free assessment <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* What every athlete gets */}
        <div className="mb-14 border border-stone-800 rounded-sm p-7 md:p-9 bg-stone-900/20">
          <h3 className="font-athletic text-2xl text-white uppercase mb-5">What Every Athlete Gets</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3">
            {IN_SEASON_INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-stone-300">
                <Check className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-stone-500 text-xs mt-5">A free introductory assessment is available before enrollment.</p>
        </div>

        {/* Step 2 — recurring days + times */}
        <div ref={daysRef} className="mb-14 scroll-mt-40">
          <div className="flex items-start gap-4 mb-8">
            <span className="w-7 h-7 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">2</span>
            <div>
              <h3 className="font-athletic text-2xl md:text-3xl text-white uppercase">Choose Your Training Days</h3>
              <p className="text-stone-500 text-xs uppercase tracking-widest mt-1">
                {allDays
                  ? `${tier.frequency} trains all four days — pick a time for each · Chicago time`
                  : `Pick ${tier.perWeek} recurring ${tier.perWeek === 1 ? 'day' : 'days'} and a time for each (${slots.length} of ${tier.perWeek} selected) · Chicago time`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {IN_SEASON_DAYS.map((d) => {
              const picked = slots.find((id) => dayOf(id) === d.id);
              const blocked = !picked && slots.length >= tier.perWeek;
              return (
                <div
                  key={d.id}
                  className={`p-5 rounded-sm border transition-all ${
                    picked ? 'border-orange-500 bg-orange-600/[0.08]' : blocked ? 'border-stone-900 opacity-40' : 'border-stone-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-athletic text-lg sm:text-xl text-white uppercase">{d.label}</span>
                    <span className={`w-5 h-5 flex-shrink-0 rounded-sm border-2 flex items-center justify-center ${picked ? 'border-orange-500 bg-orange-500' : 'border-stone-700'}`}>
                      {picked && <Check className="w-3 h-3 text-white" strokeWidth={4} />}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {d.slots.map((s) => {
                      const on = picked === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => pickSlot(s.id)}
                          aria-pressed={on}
                          aria-label={`${d.label} ${s.time}`}
                          disabled={blocked}
                          className={`w-full text-left px-3 py-2.5 rounded-sm border text-xs uppercase tracking-widest transition-colors ${
                            on
                              ? 'border-orange-500 bg-orange-600 text-white'
                              : blocked
                                ? 'border-stone-900 text-stone-600 cursor-not-allowed'
                                : 'border-stone-700 text-stone-300 hover:border-orange-500 hover:text-white'
                          }`}
                        >
                          {s.time}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          {!allDays && slots.length >= tier.perWeek && (
            <p className="text-stone-600 text-[10px] uppercase tracking-widest mt-3">To change days, tap a selected time to remove it, then pick another day.</p>
          )}
        </div>

        {/* Step 3 — review before payment */}
        <div className="bg-stone-900/30 border border-stone-800 rounded-sm p-7 md:p-10">
          <div className="flex items-start gap-4 mb-8">
            <span className="w-7 h-7 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">3</span>
            <div>
              <h3 className="font-athletic text-2xl md:text-3xl text-white uppercase">Review Before Payment</h3>
              <p className="text-stone-500 text-xs uppercase tracking-widest mt-1">{IN_SEASON_DATES}</p>
            </div>
          </div>

          <div className="space-y-5 mb-6">
            <div className="flex justify-between items-start gap-4">
              <div>
                <p className="text-white text-sm font-medium">{IN_SEASON_NAME} ({tier.frequency})</p>
                <p className="text-stone-500 text-xs mt-0.5">{tier.visits} coached sessions · {tier.hours} hours · ${inSeasonPerVisit(tier)} per visit</p>
              </div>
              <p className="text-white font-mono text-sm flex-shrink-0">{money(price)}</p>
            </div>

            <div>
              <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-1">Selected sessions</p>
              <p className="text-sm text-white">
                {daysComplete
                  ? formatSlotList(slots, true)
                  : <span className="text-amber-400">Choose {remaining} more {remaining === 1 ? 'day' : 'days'} above</span>}
              </p>
            </div>

            <div>
              <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-2">Training dates</p>
              {dateRows.length === 0 ? (
                <p className="text-sm text-stone-500">Your dates appear here once you choose your days.</p>
              ) : (
                <div className="space-y-2">
                  {dateRows.map(({ d, left, passed }) => (
                    <details key={d.id} className="group border border-stone-800 rounded-sm">
                      <summary className="cursor-pointer list-none flex justify-between items-center px-4 py-3 text-sm text-stone-300">
                        <span>{d.label}s</span>
                        <span className="text-stone-500 text-xs">
                          {left.length} {passed ? 'dates left' : 'dates'}{' '}
                          <span className="group-open:hidden">▾</span><span className="hidden group-open:inline">▴</span>
                        </span>
                      </summary>
                      <p className="px-4 pb-3 text-xs text-stone-400 leading-relaxed">
                        {left.map(formatIsoShort).join(' · ')}
                      </p>
                    </details>
                  ))}
                  <p className="text-stone-500 text-xs leading-relaxed">
                    {config.closures.length > 0
                      ? offWeekNote(config.closures, config.extraSessions)
                      : 'The season window spans 13 weeks. One off week, confirmed by Coach Mark, leaves 12 training weeks.'}
                    {anyPassed && ` The season started ${formatIsoShort(IN_SEASON_START_ISO)}, so dates that have already passed aren’t listed. Ask Coach Mark about makeup sessions.`}
                  </p>
                </div>
              )}
            </div>

            <div>
              <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-2">Where you&rsquo;ll train</p>
              <GymLocation details />
            </div>

            <div>
              <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-2">Cancellation &amp; makeup terms</p>
              {config.terms ? (
                <div className="text-xs text-stone-300 leading-relaxed space-y-2">
                  {config.terms.split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}
                </div>
              ) : (
                <p className="text-xs text-stone-500">Posted here before enrollment opens.</p>
              )}
            </div>
          </div>

          <div className="border-t border-stone-800 pt-5 space-y-3">
            {!config.taxIncluded && (
              <div className="flex justify-between text-sm">
                <span className="text-stone-400">IL Sales Tax (10.25%)</span>
                <span className="text-white font-mono">{money(tax)}</span>
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-stone-500 text-[10px] uppercase tracking-widest mb-1">Total due today</p>
                <p className="font-athletic text-5xl text-white">{money(total)}</p>
              </div>
              <p className="text-stone-500 text-[10px] uppercase tracking-widest sm:text-right leading-relaxed">
                {config.taxIncluded ? 'All-inclusive · ' : ''}One-time payment · No auto-renewal<br />Camps &amp; leagues not included
              </p>
            </div>
          </div>

          {!config.loaded ? (
            <p className="mt-8 text-center text-stone-600 text-[10px] uppercase tracking-widest">Checking enrollment status…</p>
          ) : config.salesOpen ? (
            <>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={!daysComplete}
                className="w-full mt-8 bg-orange-600 hover:bg-orange-500 disabled:bg-stone-800 disabled:text-stone-500 disabled:cursor-not-allowed text-white font-bold uppercase tracking-widest text-xs py-5 rounded-sm transition-all duration-300 enabled:hover:scale-[1.01] enabled:active:scale-[0.99] flex items-center justify-center gap-2"
              >
                {daysComplete
                  ? <>Continue to secure checkout · {money(total)} <ArrowRight className="w-4 h-4" /></>
                  : `Choose ${tier.perWeek} ${tier.perWeek === 1 ? 'day' : 'days'} to continue`}
              </button>
              <p className="text-stone-600 text-[10px] uppercase tracking-widest text-center mt-4">
                Secure checkout via Stripe · You'll confirm these details again before paying
              </p>
            </>
          ) : (
            <div className="mt-8 border border-amber-500/30 bg-amber-500/[0.06] rounded-sm p-6 text-center">
              <p className="flex items-center justify-center gap-2 font-athletic text-xl text-white uppercase mb-2">
                <Lock className="w-4 h-4 text-amber-400" /> Enrollment Opens Soon
              </p>
              <p className="text-stone-400 text-xs leading-relaxed max-w-md mx-auto mb-5">
                Pricing and schedule are set. Leave your details and we'll let you know the moment checkout opens.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="/challenge?src=in-season-waitlist"
                  className="w-full sm:w-auto bg-orange-600 hover:bg-orange-500 text-white font-bold uppercase tracking-widest text-[10px] px-8 py-4 rounded-sm transition-colors inline-flex items-center justify-center gap-2"
                >
                  Get notified <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection('assessment')}
                  className="w-full sm:w-auto border border-stone-700 hover:border-orange-500 text-stone-200 font-bold uppercase tracking-widest text-[10px] px-8 py-4 rounded-sm transition-colors"
                >
                  Book a free assessment
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default InSeasonRefinement;
