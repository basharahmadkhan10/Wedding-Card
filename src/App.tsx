import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, MailOpen } from 'lucide-react';
import { AmbientParticlesCanvas } from './components/AmbientParticlesCanvas';
import { EnvelopeStage } from './components/EnvelopeStage';
import { HeroArchCard } from './components/HeroArchCard';
import { OrnamentalDivider } from './components/IslamicMotifs';
import { NasheedPlayer } from './components/NasheedPlayer';
import { Preloader } from './components/Preloader';
import { BARAT_WEDDING, UI_COPY, type Language } from './data/weddingData';
import { useNasheedAudio } from './hooks/useNasheedAudio';

// Code-split below-the-fold sections for fast first paint on low-internet connections
const QuranDuaCard = lazy(() => import('./components/QuranDuaCard'));
const SaveTheDateSection = lazy(() => import('./components/SaveTheDateSection'));
const EventsSection = lazy(() => import('./components/EventsSection'));
const VenueMapSection = lazy(() => import('./components/VenueMapSection'));
const CalendarReminderSection = lazy(() => import('./components/CalendarReminderSection'));
const WishesRsvpSection = lazy(() => import('./components/WishesRsvpSection'));
const StoryPlayerBar = lazy(() => import('./components/StoryPlayerBar'));

type ExperienceStage = 'preloader' | 'envelope' | 'invitation';

interface CachedScrollBounds {
  maxScroll: number;
  saveStopY: number;
  savePassedEndY: number;
  hasSaveSection: boolean;
}

export function App() {
  const [stage, setStage] = useState<ExperienceStage>('preloader');
  const [lang, setLang] = useState<Language>('en');
  const [isStoryAutoPlaying, setIsStoryAutoPlaying] = useState(true);
  const [isDateRevealed, setIsDateRevealed] = useState(false);
  const [isWaitingAtDate, setIsWaitingAtDate] = useState(false);

  const boundsRef = useRef<CachedScrollBounds>({
    maxScroll: 0,
    saveStopY: 0,
    savePassedEndY: 0,
    hasSaveSection: false,
  });

  const { isPlaying, isUsingFallbackAmbient, startAudio, toggleAudio } = useNasheedAudio(
    BARAT_WEDDING.nasheedAudioPath,
  );

  // Quietly prefetch below-the-fold lazy chunks during Preloader/Envelope so transition is instant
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
        ? `${names} — دعوت نامہ تقریبِ برات`
        : `${names} — You are Invited with Family | Barat`;
    document.documentElement.lang = lang;
  }, [lang]);

  // Measure layout bounds only when DOM size or viewport changes (zero per-frame layout reflow!)
  const measureScrollBounds = useCallback(() => {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const saveDateEl = document.getElementById('save-the-date');
    if (saveDateEl) {
      boundsRef.current = {
        maxScroll,
        saveStopY: Math.max(0, saveDateEl.offsetTop - 24),
        savePassedEndY: saveDateEl.offsetTop + saveDateEl.offsetHeight * 0.65,
        hasSaveSection: true,
      };
    } else {
      boundsRef.current = {
        maxScroll,
        saveStopY: 0,
        savePassedEndY: 0,
        hasSaveSection: false,
      };
    }
  }, []);

  useEffect(() => {
    if (stage !== 'invitation') return;
    measureScrollBounds();
    const ro = new ResizeObserver(measureScrollBounds);
    ro.observe(document.body);
    window.addEventListener('resize', measureScrollBounds, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureScrollBounds);
    };
  }, [stage, measureScrollBounds]);

  // Movie-style gentle story auto-scroll: uses cached bounds (0 reflows/sec) & pauses at Save Date
  useEffect(() => {
    if (stage !== 'invitation' || !isStoryAutoPlaying || isWaitingAtDate) return;

    let rafId = 0;
    let lastTime = performance.now();
    let pixelRemainder = 0;

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const { maxScroll, saveStopY, savePassedEndY, hasSaveSection } = boundsRef.current;

      if (!isDateRevealed && hasSaveSection) {
        if (window.scrollY >= saveStopY && window.scrollY < savePassedEndY) {
          setIsWaitingAtDate(true);
          return;
        }
      }

      if (window.scrollY < maxScroll - 2) {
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
    }, isDateRevealed ? 300 : 900);

    const stopOnUserInput = () => {
      setIsWaitingAtDate(false);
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
  }, [stage, isStoryAutoPlaying, isWaitingAtDate, isDateRevealed, measureScrollBounds]);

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

  const handleDateRevealed = useCallback(() => {
    setIsDateRevealed(true);
    setIsWaitingAtDate((waiting) => {
      if (waiting) {
        window.setTimeout(() => setIsWaitingAtDate(false), 1600);
      }
      return waiting;
    });
  }, []);

  const handleOpenComplete = useCallback(() => {
    setIsWaitingAtDate(false);
    setIsStoryAutoPlaying(true);
    setStage('invitation');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleReplayEnvelope = useCallback(() => {
    setIsWaitingAtDate(false);
    setIsStoryAutoPlaying(false);
    setStage('envelope');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleAutoPlay = useCallback(() => {
    setIsWaitingAtDate(false);
    setIsStoryAutoPlaying((prev) => !prev);
  }, []);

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
              <QuranDuaCard lang={lang} />
              <SaveTheDateSection
                config={BARAT_WEDDING}
                lang={lang}
                isRevealed={isDateRevealed}
                isWaitingForTap={isWaitingAtDate}
                onReveal={handleDateRevealed}
              />
              <EventsSection config={BARAT_WEDDING} lang={lang} />
              <VenueMapSection config={BARAT_WEDDING} lang={lang} />
              <CalendarReminderSection config={BARAT_WEDDING} lang={lang} />
              <WishesRsvpSection lang={lang} />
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
            isAutoPlaying={isStoryAutoPlaying && !isWaitingAtDate}
            isWaitingForTap={isWaitingAtDate}
            onToggleAutoPlay={handleToggleAutoPlay}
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
