
import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MagneticButton from './MagneticButton';
import KickoffCountdown from './KickoffCountdown';
import { IN_SEASON_DATES_SHORT, IN_SEASON_KICKOFF } from '../constants';
import { scrollToSection } from '../lib/scrollToSection';

const Hero: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const ballContainerRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial entrance timeline
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    gsap.set(headlineRef.current, { y: 120, opacity: 0, filter: 'blur(30px)' });
    gsap.set(ctaRef.current, { y: 60, opacity: 0 });
    // Rests at 1.06 rather than 1 so the mouse-parallax drift below never
    // exposes an edge of the full-bleed image.
    gsap.set(ballContainerRef.current, { scale: 1.18, opacity: 0 });
    gsap.set(glowRef.current, { opacity: 0, scale: 0.4 });

    tl.to(ballContainerRef.current, {
      scale: 1.06,
      opacity: 1,
      duration: 3,
      ease: "expo.out"
    })
    .to(glowRef.current, {
      opacity: 1,
      scale: 1,
      duration: 2.5,
    }, "-=2.5")
    .to(headlineRef.current, { 
      y: 0, 
      opacity: 1, 
      filter: 'blur(0px)', 
      duration: 2 
    }, "-=1.8")
    .to(ctaRef.current, { 
      y: 0, 
      opacity: 1, 
      duration: 1.5 
    }, "-=1.2");

    // Scroll-linked Deep Zoom Effect
    ScrollTrigger.create({
      trigger: heroRef.current,
      start: "top top",
      end: "bottom top",
      scrub: 1.5,
      onUpdate: (self) => {
        const progress = self.progress;
        
        // Slow push-in as the hero exits. The old 7x zoom was tuned for a
        // circular crop; a full-bleed photo only needs a subtle drift.
        gsap.set(ballContainerRef.current, {
          scale: 1.06 + (progress * 0.5),
          opacity: 1 - (progress * 1.3),
          y: progress * 120
        });
        
        // Glow expansion
        gsap.set(glowRef.current, {
          scale: 1 + (progress * 4),
          opacity: 1 - (progress * 1.2)
        });

        // Parallax and fade for text
        gsap.set(headlineRef.current, {
          y: progress * -350,
          opacity: 1 - (progress * 2),
          scale: 1 + (progress * 0.1)
        });
        
        gsap.set(ctaRef.current, {
          y: progress * -250,
          opacity: 1 - (progress * 2.5)
        });
      }
    });

    // Mouse movement interaction
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const xPos = (clientX / window.innerWidth - 0.5) * 20;
      const yPos = (clientY / window.innerHeight - 0.5) * 20;
      
      gsap.to(ballContainerRef.current, {
        x: xPos,
        y: yPos,
        duration: 3,
        ease: "power2.out"
      });
      
      gsap.to(glowRef.current, {
        x: xPos * 1.2,
        y: yPos * 1.2,
        duration: 4,
        ease: "power2.out"
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section 
      ref={heroRef} 
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black"
    >
      {/* Background Glow Layer */}
      <div 
        ref={glowRef}
        className="absolute w-[100vh] h-[100vh] rounded-full blur-[180px] pointer-events-none z-0 opacity-80"
        style={{ 
          background: 'radial-gradient(circle at center, rgba(255, 100, 0, 0.25) 0%, transparent 70%)'
        }}
      />

      {/* Main Visual: full-bleed team poster */}
      <div
        ref={ballContainerRef}
        className="absolute inset-0 z-10 pointer-events-none"
      >
        <img
          src="/images/hero-legacy.jpg"
          alt="Legacy athletes training"
          /* LCP image — load eagerly rather than lazily. */
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover object-center"
        />

        {/* Darkest through the center, where the headline sits and where the
            poster carries its own LEGACY wordmark. Keeps the athletes at the
            edges readable without two competing wordmarks stacked up. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.66) 45%, rgba(0,0,0,0.45) 100%)'
          }}
        />

        {/* Blends the photo into the black page above and below. */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
      </div>

      {/* Content — in normal flow (not absolutely positioned) so the section grows
          to fit it: on short phones nothing is clipped by overflow-hidden; it just
          scrolls. Top padding clears the fixed header (utility bar + nav). */}
      <div className="relative z-20 w-full flex flex-col items-center justify-center px-6 text-center pt-[9.5rem] pb-16 md:pb-28">

        {/* In-Season homepage copy from the client's 2026-11-25 brief; title changed
            to "Stronger as the season goes on" at Mark's request 2026-11-30.
            Seasonal: revisit when the in-season program ends. */}
        <div className="mb-5 md:mb-6 flex flex-wrap items-center justify-center gap-2">
          {['Ages 11–18', '12-Week In-Season', IN_SEASON_DATES_SHORT].map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center border border-orange-500/30 bg-orange-600/10 px-3.5 py-1.5 rounded-full text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-orange-400 font-bold"
            >
              {badge}
            </span>
          ))}
        </div>

        <h1
          ref={headlineRef}
          // 9.4vw keeps "STRONGER AS THE" / "SEASON GOES ON" on two clean lines on
          // every phone width (measured 360–430px); fixed sizes take over from sm up.
          className="font-athletic text-[9.4vw] sm:text-6xl md:text-7xl lg:text-8xl leading-[0.92] text-white mb-5 md:mb-6 max-w-5xl"
        >
          STRONGER AS THE <br />
          <span className="bg-gradient-to-r from-orange-500 to-amber-400 text-transparent bg-clip-text">SEASON GOES ON</span>
        </h1>

        <div ref={ctaRef} className="flex flex-col items-center max-w-4xl">
          <div className="text-stone-300 text-sm md:text-lg leading-relaxed mb-8 md:mb-10 max-w-2xl space-y-1">
            <p>Movement is a skill. Refine how you plant, change pace, and finish through contact.</p>
            <p>Build the strength and endurance to repeat those moves late in games.</p>
            <p className="text-white font-medium">That’s where confidence comes from: you’ve made that play before.</p>
          </div>

          {/* Dropped on short screens (iPhone SE, small laptops) so the primary CTA
              stays above the fold. */}
          <KickoffCountdown
            target={IN_SEASON_KICKOFF}
            label="In-Season Kickoff Countdown"
            className="mb-8 md:mb-10 [@media(max-height:760px)]:hidden"
          />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 w-full sm:w-auto">
            <MagneticButton
              className="w-full sm:w-auto !px-12 !py-5 text-lg !bg-orange-600 !text-white hover:!bg-orange-500 shadow-[0_0_60px_rgba(234,88,12,0.25)]"
              onClick={() => scrollToSection('in-season')}
            >
              SEE IN-SEASON PACKAGES
            </MagneticButton>

            <MagneticButton
              type="secondary"
              className="w-full sm:w-auto !px-12 !py-5 text-lg"
              onClick={() => scrollToSection('assessment')}
            >
              BOOK FREE ASSESSMENT
            </MagneticButton>
          </div>

          <p className="hidden sm:block text-stone-600 text-[9px] md:text-[10px] uppercase tracking-[0.25em] mt-8">
            12-Week In-Season Refinement · {IN_SEASON_DATES_SHORT} · Pilsen, Chicago
          </p>
        </div>
      </div>

      {/* Desktop only — on phones the content reaches the bottom and this would sit on the CTAs. */}
      <div className="hidden md:flex absolute bottom-16 left-1/2 -translate-x-1/2 z-30 flex-col items-center opacity-40 pointer-events-none">
        <div className="w-px h-28 bg-gradient-to-b from-orange-600 via-orange-500/30 to-transparent"></div>
        <span className="text-[8px] tracking-[1.2em] text-stone-800 uppercase mt-8 ml-3">Start Now</span>
      </div>
    </section>
  );
};

export default Hero;
