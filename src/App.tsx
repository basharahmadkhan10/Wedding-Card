import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, MailOpen } from 'lucide-react';
import { AmbientParticlesCanvas } from './components/AmbientParticlesCanvas';
import { EnvelopeStage } from './components/EnvelopeStage';
import { HeroArchCard } from './components/HeroArchCard';
import { OrnamentalDivider } from './components/IslamicMotifs';
import { NasheedPlayer } from './components/NasheedPlayer';
import { Preloader } from './components/Preloader';
import type { StoryPauseReason } from './components/StoryPlayerBar';
import { BARAT_WEDDING, UI_COPY, type Language } from './data/weddingData';
import { useNasheedAudio } from './hooks/useNasheedAudio';

const QuranDuaCard = lazy(() => import('./components/QuranDuaCard'));
const SaveTheDateSection = lazy(() => import('./components/SaveTheDateSection'));
const EventsSection = lazy(() => import('./components/EventsSection'));
const VenueMapSection = lazy(() => import('./components/VenueMapSection'));
const CalendarReminderSection = lazy(() => import('./components/CalendarReminderSection'));
const WishesRsvpSection = lazy(() => import('./components/WishesRsvpSection'));
const StoryPlayerBar = lazy(() => import('./components/StoryPlayerBar'));

type ExperienceStage = 'preloader' | 'envelope' | 'invitation';

interface SectionRange {
  stopY: number;
  passedEndY: number;
  ready: boolean;
}

interface CachedScrollBounds {
  maxScroll: number;
  quran: SectionRange;
  saveDate: SectionRange;
  venueMap: SectionRange;
  calendarSave: SectionRange;
  rsvp: SectionRange;
}

const EMPTY_RANGE: SectionRange = { stopY: 0, passedEndY: 0, ready: false };

function measureCenteredRange(id: string, maxScroll: number, vh: number): SectionRange {
  const el = document.getElementById(id);
  if (!el) return EMPTY_RANGE;
  const idealTop = el.offsetTop - Math.max(20, (vh - el.offsetHeight) * 0.42);
  const stopY = Math.min(maxScroll, Math.max(0, idealTop));
  return {
    stopY,
    passedEndY: Math.max(stopY + 140, el.offsetTop + el.offsetHeight * 0.8),
    ready: true,
  };
}

export function App() {
  const [stage, setStage] = useState<ExperienceStage>('preloader');
  const [lang, setLang] = useState<Language>('en');
  const [isStoryAutoPlaying, setIsStoryAutoPlaying] = useState(true);
  const [pauseReason, setPauseReason] = useState<StoryPauseReason>(null);
  const [mapCountdownSec, setMapCountdownSec] = useState(5);

  const [hasBlessed, setHasBlessed] = useState(false);
  const [isDateRevealed, setIsDateRevealed] = useState(false);
  const [hasViewedMap, setHasViewedMap] = useState(false);
  const [hasSavedCalendar, setHasSavedCalendar] = useState(false);

  const boundsRef = useRef<CachedScrollBounds>({
    maxScroll: 0,
    quran: EMPTY_RANGE,
    saveDate: EMPTY_RANGE,
    venueMap: EMPTY_RANGE,
    calendarSave: EMPTY_RANGE,
    rsvp: EMPTY_RANGE,
  });

  const { isPlaying, isUsingFallbackAmbient, startAudio, toggleAudio } = useNasheedAudio(
    BARAT_WEDDING.nasheedAudioPath,
  );

  // Quietly prefetch below-the-fold lazy chunks during Preloader/Envelope
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void import('./components/QuranDuaCard');
      void import('./components/SaveTheDateSection');
      void import('./components/EventsSection');
      void import('./components/VenueMapSection');
      void import('./components/CalendarReminderSection');
      void import('./components/WishesRsvpSection');
      void import('./components/StoryPlayerBar');
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const names = `${BARAT_WEDDING.bride.firstName[lang]} & ${BARAT_WEDDING.groom.firstName[lang]}`;
    document.title =
      lang === 'ur'
        ? `${names} — دعوت نامہ تقریبِ نکاح`
        : `${names} — You are Invited with Family | Nikkah`;
    document.documentElement.lang = lang;
  }, [lang]);

  const measureScrollBounds = useCallback(() => {
    const vh = window.innerHeight;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    boundsRef.current = {
      maxScroll,
      quran: measureCenteredRange('chapter-quran', maxScroll, vh),
      saveDate: measureCenteredRange('save-the-date', maxScroll, vh),
      venueMap: measureCenteredRange('venue-map', maxScroll, vh),
      calendarSave: measureCenteredRange('calendar-save', maxScroll, vh),
      rsvp: measureCenteredRange('duas-rsvp', maxScroll, vh),
    };
  }, []);

  useEffect(() => {
    if (stage !== 'invitation') return;
    measureScrollBounds();
    const ro = new ResizeObserver(measureScrollBounds);
    ro.observe(document.body);
    const mainEl = document.getElementById('main-content');
    const mo = mainEl ? new MutationObserver(measureScrollBounds) : null;
    if (mainEl && mo) {
      mo.observe(mainEl, { childList: true, subtree: true });
    }
    window.addEventListener('resize', measureScrollBounds, { passive: true });
    return () => {
      ro.disconnect();
      mo?.disconnect();
      window.removeEventListener('resize', measureScrollBounds);
    };
  }, [stage, measureScrollBounds]);

  // 5-second scenic pause countdown at Venue Map before resuming automatically
  useEffect(() => {
    if (pauseReason !== 'map5s') return;

    const tickInterval = window.setInterval(() => {
      setMapCountdownSec((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    const resumeTimer = window.setTimeout(() => {
      setHasViewedMap(true);
      setPauseReason(null);
    }, 5000);

    return () => {
      window.clearInterval(tickInterval);
      window.clearTimeout(resumeTimer);
    };
  }, [pauseReason]);

  // Play Story auto-scroll loop using cached section bounds (zero per-frame layout reflow)
  useEffect(() => {
    if (stage !== 'invitation' || !isStoryAutoPlaying || pauseReason !== null) return;

    let rafId = 0;
    let lastTime = performance.now();
    let pixelRemainder = 0;

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const b = boundsRef.current;
      if (!b.calendarSave.ready || !b.rsvp.ready) {
        measureScrollBounds();
      }
      const updated = boundsRef.current;
      const y = window.scrollY;

      if (!hasBlessed && updated.quran.ready && y >= updated.quran.stopY) {
        setPauseReason('ameen');
        return;
      }

      if (hasBlessed && !isDateRevealed && updated.saveDate.ready && y >= updated.saveDate.stopY) {
        setPauseReason('date');
        return;
      }

      if (
        hasBlessed &&
        isDateRevealed &&
        !hasViewedMap &&
        updated.venueMap.ready &&
        y >= updated.venueMap.stopY
      ) {
        setMapCountdownSec(5);
        setPauseReason('map5s');
        return;
      }

      if (
        hasBlessed &&
        isDateRevealed &&
        hasViewedMap &&
        !hasSavedCalendar &&
        updated.calendarSave.ready &&
        y >= updated.calendarSave.stopY
      ) {
        setPauseReason('calendar');
        return;
      }

      if (
        hasBlessed &&
        isDateRevealed &&
        hasViewedMap &&
        hasSavedCalendar &&
        updated.rsvp.ready &&
        y >= updated.rsvp.stopY
      ) {
        setPauseReason('rsvp');
        setIsStoryAutoPlaying(false);
        return;
      }

      if (y < updated.maxScroll - 2) {
        pixelRemainder += 88 * dt;
        const wholePx = Math.floor(pixelRemainder);
        if (wholePx >= 1) {
          pixelRemainder -= wholePx;
          window.scrollBy({ top: wholePx, behavior: 'instant' as ScrollBehavior });
        }
        rafId = window.requestAnimationFrame(step);
      } else {
        setIsStoryAutoPlaying(false);
      }
    };

    const startDelay = window.setTimeout(() => {
      measureScrollBounds();
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(step);
    }, 650);

    const stopOnUserInput = () => {
      setPauseReason(null);
      setIsStoryAutoPlaying(false);
    };
    window.addEventListener('wheel', stopOnUserInput, { passive: true, once: true });
    window.addEventListener('touchstart', stopOnUserInput, { passive: true, once: true });

    return () => {
      window.clearTimeout(startDelay);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopOnUserInput);
      window.removeEventListener('touchstart', stopOnUserInput);
    };
  }, [
    stage,
    isStoryAutoPlaying,
    pauseReason,
    hasBlessed,
    isDateRevealed,
    hasViewedMap,
    hasSavedCalendar,
    measureScrollBounds,
  ]);

  // Prevent text selection & copy/paste outside input fields
  useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA';
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    };

    const handleSelectStart = (e: Event) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('copy', handleCopyOrCut);
    document.addEventListener('cut', handleCopyOrCut);
    document.addEventListener('selectstart', handleSelectStart);

    return () => {
      document.removeEventListener('copy', handleCopyOrCut);
      document.removeEventListener('cut', handleCopyOrCut);
      document.removeEventListener('selectstart', handleSelectStart);
    };
  }, []);

  const handlePreloaderComplete = useCallback(() => setStage('envelope'), []);

  const handleStartMusic = useCallback(() => {
    void startAudio();
  }, [startAudio]);

  const handleToggleMusic = useCallback(() => {
    void toggleAudio();
  }, [toggleAudio]);

  // Clean auto-resume timers whenever user completes an awaited checkpoint tap
  useEffect(() => {
    if (pauseReason === 'ameen' && hasBlessed) {
      const t = window.setTimeout(() => setPauseReason(null), 1200);
      return () => window.clearTimeout(t);
    }
    if (pauseReason === 'date' && isDateRevealed) {
      const t = window.setTimeout(() => setPauseReason(null), 1600);
      return () => window.clearTimeout(t);
    }
    if (pauseReason === 'calendar' && hasSavedCalendar) {
      const t = window.setTimeout(() => setPauseReason(null), 1200);
      return () => window.clearTimeout(t);
    }
  }, [pauseReason, hasBlessed, isDateRevealed, hasSavedCalendar]);

  const handleBlessed = useCallback(() => {
    setHasBlessed(true);
  }, []);

  const handleDateRevealed = useCallback(() => {
    setIsDateRevealed(true);
  }, []);

  const handleCalendarAction = useCallback(() => {
    setHasSavedCalendar(true);
  }, []);

  const handleSkipCurrentPause = useCallback(() => {
    setPauseReason((current) => {
      if (current === 'ameen') setHasBlessed(true);
      if (current === 'date') setIsDateRevealed(true);
      if (current === 'map5s') setHasViewedMap(true);
      if (current === 'calendar') setHasSavedCalendar(true);
      return null;
    });
  }, []);

  const handleOpenComplete = useCallback(() => {
    setPauseReason(null);
    setIsStoryAutoPlaying(true);
    setStage('invitation');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleReplayEnvelope = useCallback(() => {
    setPauseReason(null);
    setIsStoryAutoPlaying(false);
    setStage('envelope');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleAutoPlay = useCallback(() => {
    if (pauseReason && pauseReason !== 'rsvp') {
      handleSkipCurrentPause();
      setIsStoryAutoPlaying(true);
      return;
    }
    setPauseReason(null);
    setIsStoryAutoPlaying((prev) => !prev);
  }, [pauseReason, handleSkipCurrentPause]);

  const coupleNamesDisplay = useMemo(
    () => `${BARAT_WEDDING.bride.firstName[lang]} & ${BARAT_WEDDING.groom.firstName[lang]}`,
    [lang],
  );

  return (
    <>
      <AmbientParticlesCanvas />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#d4af37] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#0b0b0d]"
      >
        Skip to invitation content
      </a>

      {stage === 'preloader' && (
        <Preloader lang={lang} onChangeLang={setLang} onComplete={handlePreloaderComplete} />
      )}

      {stage === 'envelope' && (
        <EnvelopeStage
          config={BARAT_WEDDING}
          lang={lang}
          onChangeLang={setLang}
          onStartMusic={handleStartMusic}
          onOpenComplete={handleOpenComplete}
        />
      )}

      {stage === 'invitation' && (
        <div className="relative z-10 min-h-screen bg-onyx-luxury text-[#faf0e6] pb-20">
          <HeroArchCard config={BARAT_WEDDING} lang={lang} onChangeLang={setLang} />

          <main id="main-content" className="space-y-4 sm:space-y-6">
            <Suspense fallback={<div className="h-40" aria-hidden="true" />}>
              <QuranDuaCard
                lang={lang}
                isWaitingForTap={pauseReason === 'ameen'}
                onBlessed={handleBlessed}
              />
              <SaveTheDateSection
                config={BARAT_WEDDING}
                lang={lang}
                isRevealed={isDateRevealed}
                isWaitingForTap={pauseReason === 'date'}
                onReveal={handleDateRevealed}
              />
              <EventsSection config={BARAT_WEDDING} lang={lang} />
              <VenueMapSection
                config={BARAT_WEDDING}
                lang={lang}
                isWaiting5s={pauseReason === 'map5s'}
              />
              <CalendarReminderSection
                config={BARAT_WEDDING}
                lang={lang}
                isWaitingForTap={pauseReason === 'calendar'}
                onCalendarAction={handleCalendarAction}
                onSkipStep={handleSkipCurrentPause}
              />
              <WishesRsvpSection lang={lang} isHighlighted={pauseReason === 'rsvp'} />
            </Suspense>
          </main>

          <footer className="mt-10 px-4 pt-8 pb-6 text-center">
            <OrnamentalDivider className="mb-6" />
            <p
              dir={lang === 'ur' ? 'rtl' : 'ltr'}
              className={`gold-foil-text-light ${
                lang === 'ur' ? 'urdu-text text-3xl font-bold' : 'font-script text-4xl'
              }`}
            >
              {coupleNamesDisplay}
            </p>
            <p
              dir={lang === 'ur' ? 'rtl' : 'ltr'}
              className={`mt-2 text-[#faf0e6] ${
                lang === 'ur' ? 'urdu-text text-base' : 'font-serif text-base'
              }`}
            >
              {BARAT_WEDDING.hostSignOff[lang]}
            </p>
            <p
              dir={lang === 'ur' ? 'rtl' : 'ltr'}
              className={`mt-1 text-xs text-[#f3dfd3]/85 ${lang === 'ur' ? 'urdu-text text-sm' : ''}`}
            >
              {UI_COPY.footer.thanks[lang]}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleScrollTop}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c58976]/60 bg-[#1b1211] px-4 py-2 text-xs font-medium text-[#faf0e6] hover:border-[#fae0d4] transition-colors cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5 text-[#e7b9a7]" />
                <span>{UI_COPY.footer.top[lang]}</span>
              </button>

              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c58976]/60 bg-[#1b1211] px-4 py-2 text-xs font-medium text-[#faf0e6] hover:border-[#fae0d4] transition-colors cursor-pointer"
              >
                <MailOpen className="h-3.5 w-3.5 text-[#e7b9a7]" />
                <span>{UI_COPY.footer.replay[lang]}</span>
              </button>
            </div>
          </footer>
        </div>
      )}

      {stage === 'invitation' && (
        <Suspense fallback={null}>
          <StoryPlayerBar
            lang={lang}
            isAutoPlaying={isStoryAutoPlaying && pauseReason === null}
            pauseReason={pauseReason}
            mapCountdownSec={mapCountdownSec}
            onToggleAutoPlay={handleToggleAutoPlay}
            onSkipPause={handleSkipCurrentPause}
          />
        </Suspense>
      )}

      {(stage === 'invitation' || isPlaying) && (
        <NasheedPlayer
          isPlaying={isPlaying}
          isFallbackAmbient={isUsingFallbackAmbient}
          lang={lang}
          onToggle={handleToggleMusic}
        />
      )}
    </>
  );
}

export default App;
