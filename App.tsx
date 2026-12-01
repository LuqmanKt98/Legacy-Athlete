
import React, { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import QuickAccessHub from './components/QuickAccessHub';
import MemberPortal from './components/MemberPortal';
import SocialProof from './components/SocialProof';
import WhyLegacyAthlete from './components/WhyLegacyAthlete';
import Programs from './components/Programs';
import Stats from './components/Stats';
import BookingSystem from './components/BookingSystem';
import FreeAssessmentForm from './components/FreeAssessmentForm';
import Pricing from './components/Pricing';
import Roadmap from './components/Roadmap';
import Footer from './components/Footer';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import Philosophy from './components/Philosophy';
import TrackableProgress from './components/TrackableProgress';
import TheGap from './components/TheGap';
import HolidayCamps from './components/HolidayCamps';
import InSeasonRefinement from './components/InSeasonRefinement';
import Gallery from './components/Gallery';
import MeasurableIncreases from './components/MeasurableIncreases';
import FAQ from './components/FAQ';
import History from './components/History';
import Location from './components/Location';
import Payment from './components/Payment';
import FinalCTA from './components/FinalCTA';
import CancellationPage from './components/CancellationPage';
import ChallengeLanding from './components/ChallengeLanding';
import { useAuth } from './hooks/useAuth';
import { auth } from './lib/firebase';
import { useAdminClaim } from './hooks/useAdminClaim';
import { useIdleLogout } from './hooks/useIdleLogout';
import ErrorBoundary from './components/ErrorBoundary';
import GymLocation from './components/GymLocation';

gsap.registerPlugin(ScrollTrigger);

// Admin status is determined by Firebase custom claims (token.admin == true).
// Set admin claims via the setAdminClaim Cloud Function — never hardcode emails.

const Connector = () => (
  <div className="w-full flex justify-center bg-black overflow-hidden relative z-10">
    <div className="h-24 w-px bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900/0"></div>
  </div>
);

function App() {
  const { user, loading } = useAuth();
  const isAdmin = useAdminClaim(user);
  useIdleLogout(!!user);
  const [showLogin, setShowLogin] = useState(false);
  // Logged-in users land on the homepage (with the Member Portal section) by default,
  // not the full-page dashboard — one click via "Console" opens the full dashboard.
  // onLoginSuccess still sets this true so a fresh login goes straight into the console.
  const [showDashboard, setShowDashboard] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>(undefined);
  // Several distinct products (every Holiday Camp date) can share one flat-rate plan
  // id — this carries the human-readable specific one through to Payment's display/email.
  const [selectedEventLabel, setSelectedEventLabel] = useState<string | undefined>(undefined);
  // Recurring session slots (e.g. "mon-1730") picked for an In-Season package —
  // required at checkout.
  const [selectedSlots, setSelectedSlots] = useState<string[] | undefined>(undefined);
  const selectPlan = (planId: string, label?: string, slots?: string[]) => {
    setSelectedPlanId(planId);
    setSelectedEventLabel(label);
    setSelectedSlots(slots);
  };
  const [pendingScrollTarget, setPendingScrollTarget] = useState<string | null>(null);

  // Admin claim resolves asynchronously after auth loads. When it comes back true,
  // always route straight into the Admin Command Center — admins should never land
  // on the public homepage by default, only regular members do.
  useEffect(() => {
    if (isAdmin) setShowDashboard(true);
  }, [isAdmin]);

  // After leaving the dashboard with a pending scroll target, smooth-scroll to that section
  useEffect(() => {
    if (showDashboard || !pendingScrollTarget) return;
    const id = pendingScrollTarget;
    setPendingScrollTarget(null);
    requestAnimationFrame(() => {
      const tryScroll = (attempt = 0) => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (attempt < 10) {
          setTimeout(() => tryScroll(attempt + 1), 80);
        }
      };
      tryScroll();
    });
  }, [showDashboard, pendingScrollTarget]);

  useEffect(() => {
    ScrollTrigger.config({
      autoRefreshEvents: "visibilitychange,DOMContentLoaded,load,resize"
    });

    gsap.to('body', { opacity: 1, duration: 1.5, ease: "power2.out" });

    const titles = gsap.utils.toArray('.section-title');
    titles.forEach((title: any) => {
      gsap.fromTo(title,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: title,
            start: "top 85%",
          }
        }
      );
    });
  }, []);

  if (typeof window !== 'undefined' && window.location.pathname === '/cancel') {
    return <CancellationPage />;
  }

  // Dedicated paid-ad landing page. Checked before the auth gate below so ad
  // traffic never hits a loading spinner or a login prompt on arrival.
  if (typeof window !== 'undefined' && window.location.pathname.replace(/\/$/, '') === '/challenge') {
    return <ChallengeLanding />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-stone-800 border-t-orange-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user && showDashboard) {
    if (isAdmin) {
      return <AdminPanel />;
    }
    return <Dashboard
      onLogout={() => {
        import('firebase/auth').then(({ signOut }) => signOut(auth));
        setShowDashboard(true);
      }}
      onBackToSite={() => setShowDashboard(false)}
      onBookSession={() => { setPendingScrollTarget('apply'); setShowDashboard(false); }}
    />;
  }

  if (showLogin) {
    return <Login
      onBack={() => setShowLogin(false)}
      onLoginSuccess={() => { setShowLogin(false); setShowDashboard(true); }}
    />;
  }

  const handleLoginRequired = () => setShowLogin(true);
  const handleConsoleClick = () => setShowDashboard(true);

  return (
    <main className="bg-black min-h-screen text-white selection:bg-orange-600 selection:text-white">
      <Navbar
        onPortalClick={user ? handleConsoleClick : handleLoginRequired}
        onLoginClick={handleLoginRequired}
        isLoggedIn={!!user}
        onConsoleClick={handleConsoleClick}
      />

      {/* Outcome */}
      <Hero />

      {/* Quick Access: members reach booking/console in one click, new families start their journey */}
      <QuickAccessHub isLoggedIn={!!user} onMemberAreaClick={user ? handleConsoleClick : handleLoginRequired} />

      {/* Member Portal: real booking data for logged-in members, right on the homepage */}
      {user && <MemberPortal onConsoleClick={handleConsoleClick} />}

      {/* Proof: testimonials + real program stats */}
      <SocialProof />
      <Stats />

      <Connector />

      {/* Cohort-level performance data — proof of concept */}
      <MeasurableIncreases />

      <Connector />

      {/* The Problem / Why Athletes Plateau */}
      <TheGap />

      <Connector />

      {/* Why Legacy Athlete: four pillars + comparison */}
      <WhyLegacyAthlete />

      <Connector />

      {/* Who This Is For Section */}
      <section className="py-32 px-8 bg-black">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-xs tracking-[0.4em] text-orange-500 uppercase mb-4 block">No Prior Experience Required</span>
            <h2 className="section-title font-athletic text-5xl md:text-7xl mb-8 leading-tight">
              WHO THIS <br />
              <span className="text-stone-500">IS FOR.</span>
            </h2>
            <div className="space-y-6 max-w-xl">
              <p className="text-stone-400 text-sm md:text-base leading-relaxed uppercase tracking-wider">
                Our first session is designed for athletes who are new to Legacy.
                Whether you are a beginner or an advanced player, this is where you start.
              </p>
              <ul className="space-y-4 border-l border-orange-600 pl-6 mt-8">
                <li className="text-stone-300 text-xs md:text-sm uppercase tracking-widest">• Ages 11–18+</li>
                <li className="text-stone-300 text-xs md:text-sm uppercase tracking-widest">• Beginners through advanced players</li>
                <li className="text-stone-300 text-xs md:text-sm uppercase tracking-widest">• Boys and girls</li>
                <li className="text-stone-300 text-xs md:text-sm uppercase tracking-widest">• New to structured performance training</li>
              </ul>
            </div>
          </div>
          <div className="relative aspect-video lg:aspect-square overflow-hidden rounded-lg group">
             <img
               src="/images/013A5807-45.jpg"
               className="w-full h-full object-cover grayscale opacity-60 group-hover:scale-105 transition-transform duration-1000"
               alt="Young Athlete Training"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
             <div className="absolute bottom-8 left-8">
               <span className="font-athletic text-2xl text-white">START YOUR JOURNEY</span>
             </div>
          </div>
        </div>
      </section>

      <Connector />

      {/* Programs */}
      <Programs />

      <Connector />

      {/* Legacy Athlete App / Trackable Progress */}
      <TrackableProgress />

      <Connector />

      {/* 12-Week In-Season Refinement — headline seasonal product (Nov 30 – Feb 28) */}
      <InSeasonRefinement onEnroll={(planId, label, slots) => selectPlan(planId, label, slots)} />

      <Connector />

      <HolidayCamps onSelectCamp={(planId, label) => selectPlan(planId, label)} />

      <Connector />

      {/* Inside Legacy — facility & culture gallery */}
      <Gallery />

      <Connector />

      {/* Location */}
      <Location />

      <Connector />

      {/* Pricing / First Session Details */}
      {/* Clears any camp label / training sessions left over from an earlier pick, so a
          monthly plan never shows (or emails) a camp's name. */}
      <Pricing onSelectPlan={(planId) => selectPlan(planId)} />

      <Connector />

      {/* What Happens After */}
      <Roadmap />

      <Payment
        initialPlanId={selectedPlanId}
        initialEventLabel={selectedEventLabel}
        initialSlots={selectedSlots}
        onLoginRequired={handleLoginRequired}
      />

      <Connector />

      {/* Assessment (new families) — primary conversion point of the funnel */}
      <section id="assessment" className="py-32 px-8 bg-black relative scroll-mt-40">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <span className="text-xs tracking-[0.4em] text-orange-500 uppercase mb-4 block">New Here?</span>
            <h2 className="section-title font-athletic text-5xl md:text-8xl text-white mb-8 leading-none">
              FREE ATHLETE <br /> ASSESSMENT
            </h2>
            <p className="text-stone-500 text-sm md:text-lg mb-12 leading-relaxed">
              No cost, no pressure. Tell us about your athlete and we'll schedule a coached evaluation to find the right starting point.
            </p>
            <div className="space-y-6 border-t border-stone-900 pt-8">
              <div className="flex items-start space-x-4">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2" />
                <p className="text-stone-400 text-xs uppercase tracking-widest">No Commitment Required</p>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2" />
                <p className="text-stone-400 text-xs uppercase tracking-widest">Coached Evaluation</p>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2" />
                <p className="text-stone-400 text-xs uppercase tracking-widest">Personalized Recommendation</p>
              </div>
            </div>

            {/* Gym address beside the sign-up so families know where we are right away. */}
            <div className="border-t border-stone-900 pt-8 mt-8">
              <p className="text-[10px] tracking-[0.3em] text-stone-500 uppercase mb-4">Where We Train</p>
              <GymLocation details />
            </div>
          </div>

          <FreeAssessmentForm />
        </div>
      </section>

      <Connector />

      {/* Member session booking — for athletes already in the program */}
      <section id="apply" className="py-32 px-8 bg-black relative scroll-mt-40 border-t border-stone-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <span className="text-xs tracking-[0.4em] text-orange-500 uppercase mb-4 block">Members: Book Now</span>
            <h2 className="section-title font-athletic text-5xl md:text-8xl text-white mb-8 leading-none">
              RESERVE YOUR <br /> SPOT
            </h2>
            <p className="text-stone-500 text-sm md:text-lg mb-12 leading-relaxed">
              Select a time to come in for your next coached session. We'll handle the rest.
            </p>
            <div className="space-y-6 border-t border-stone-900 pt-8">
              <div className="flex items-start space-x-4">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2" />
                <p className="text-stone-400 text-xs uppercase tracking-widest">Instant Confirmation</p>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2" />
                <p className="text-stone-400 text-xs uppercase tracking-widest">Direct Coach Communication</p>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mt-2" />
                <p className="text-stone-400 text-xs uppercase tracking-widest">Safe & Secure Booking</p>
              </div>
            </div>
          </div>

          <BookingSystem onLoginRequired={handleLoginRequired} />
        </div>
      </section>

      <Connector />

      {/* Parents FAQ */}
      <FAQ />

      <Connector />

      {/* Mission & Values — moved lower to reinforce trust after proof is established */}
      <Philosophy />

      <Connector />

      <History />

      <FinalCTA />

      <Footer onPortalClick={user ? handleConsoleClick : handleLoginRequired} />
    </main>
  );
}

export default App;
