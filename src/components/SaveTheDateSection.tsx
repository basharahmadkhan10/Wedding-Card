import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { CalendarHeart, Eye, Heart, MoonStar, Sparkles } from 'lucide-react';
import { UI_COPY, type BaratWeddingConfig, type Language } from '../data/weddingData';
import { InteractiveGuideHint } from './InteractiveGuideHint';
import { FloralCandlesBase } from './IslamicMotifs';

gsap.registerPlugin(ScrollTrigger);

interface SaveTheDateSectionProps {
  config: BaratWeddingConfig;
  lang: Language;
  isRevealed: boolean;
  isWaitingForTap: boolean;
  onReveal: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeRemaining(targetDateISO: string, targetTime: string): TimeRemaining {
  const target = new Date(`${targetDateISO}T${targetTime}:00`).getTime();
  const diff = target - Date.now();

  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Isolated 1-second ticker so updating seconds never re-renders the 31-day calendar grid or SVG candles.
 */
const CountdownTicker: React.FC<{
  dateISO: string;
  startTime: string;
  lang: Language;
}> = memo(({ dateISO, startTime, lang }) => {
  const [countdown, setCountdown] = useState<TimeRemaining>(() =>
    calculateTimeRemaining(dateISO, startTime),
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(calculateTimeRemaining(dateISO, startTime));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [dateISO, startTime]);

  const units = useMemo(
    () => [
      { label: UI_COPY.saveDate.days[lang], value: countdown.days },
      { label: UI_COPY.saveDate.hours[lang], value: countdown.hours },
      { label: UI_COPY.saveDate.mins[lang], value: countdown.minutes },
      { label: UI_COPY.saveDate.secs[lang], value: countdown.seconds },
    ],
    [countdown.days, countdown.hours, countdown.minutes, countdown.seconds, lang],
  );

  return (
    <div className="mt-6 pt-4 border-t border-[#c58976]/45">
      <p
        dir={lang === 'ur' ? 'rtl' : 'ltr'}
        className={`text-center mb-3 text-[#7a3f30] font-semibold ${
          lang === 'ur' ? 'urdu-text text-sm' : 'text-[11px] uppercase tracking-[0.2em]'
        }`}
      >
        {UI_COPY.saveDate.countdownTitle[lang]}
      </p>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="rounded-2xl border border-[#c58976]/70 bg-[#1b1211] py-2.5 text-center text-[#faf0e6]"
          >
            <span className="block font-serif text-xl sm:text-2xl font-bold text-[#fae0d4] tabular-nums">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span
              className={`block text-[#e7b9a7] ${
                lang === 'ur' ? 'urdu-text text-[11px]' : 'text-[10px] uppercase tracking-widest'
              }`}
            >
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const SaveTheDateSection: React.FC<SaveTheDateSectionProps> = memo(
  ({ config, lang, isRevealed, isWaitingForTap, onReveal }) => {
    const sectionRef = useRef<HTMLElement | null>(null);
    const revealedCardRef = useRef<HTMLDivElement | null>(null);
    const sealButtonRef = useRef<HTMLButtonElement | null>(null);
    const rippleRingRef = useRef<HTMLSpanElement | null>(null);

    const [calendarFormat, setCalendarFormat] = useState<'gregorian' | 'hijri'>('gregorian');

    useEffect(() => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.save-date-card',
          { y: 32, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.85,
            stagger: 0.16,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 84%',
              once: true,
            },
          },
        );
      }, sectionRef);

      return () => ctx.revert();
    }, []);

    useEffect(() => {
      if (isRevealed) return;

      const ctx = gsap.context(() => {
        gsap.to(rippleRingRef.current, {
          scale: isWaitingForTap ? 1.55 : 1.35,
          opacity: 0,
          duration: isWaitingForTap ? 1.15 : 1.6,
          repeat: -1,
          ease: 'power2.out',
          force3D: true,
        });

        gsap.to(sealButtonRef.current, {
          scale: isWaitingForTap ? 1.09 : 1.04,
          duration: isWaitingForTap ? 0.75 : 1.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          force3D: true,
        });
      }, sectionRef);

      return () => ctx.revert();
    }, [isRevealed, isWaitingForTap]);

    useEffect(() => {
      if (!isRevealed || !revealedCardRef.current) return;
      gsap.fromTo(
        revealedCardRef.current,
        { scale: 0.88, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)', force3D: true },
      );
    }, [isRevealed, calendarFormat]);

    const calendarMeta = useMemo(() => {
      const [yearStr, monthStr, dayStr] = config.event.dateISO.split('-');
      const year = Number(yearStr);
      const monthIndex = Number(monthStr) - 1;
      const baratDay = Number(dayStr);

      const rawFirst = new Date(year, monthIndex, 1).getDay();
      const firstDayMondayFirst = (rawFirst + 6) % 7;
      const totalDays = new Date(year, monthIndex + 1, 0).getDate();
      const monthLabel = new Date(year, monthIndex, 1).toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
      });

      return {
        firstDayMondayFirst,
        totalDays,
        monthLabel,
        baratDay,
        emptySlots: Array.from({ length: firstDayMondayFirst }),
        daysList: Array.from({ length: totalDays }, (_, idx) => idx + 1),
        yearPart: yearStr,
        monthPart: monthStr,
        dayPart: dayStr,
      };
    }, [config.event.dateISO]);

    const handleRevealDate = useCallback(() => {
      if (isRevealed) return;
      onReveal();
      confetti({
        particleCount: 46,
        spread: 64,
        origin: { y: 0.58 },
        colors: ['#c58976', '#fae0d4', '#2a1916'],
      });
    }, [isRevealed, onReveal]);

    const handleSelectGregorian = useCallback(() => setCalendarFormat('gregorian'), []);
    const handleSelectHijri = useCallback(() => setCalendarFormat('hijri'), []);

    return (
      <section
        ref={sectionRef}
        id="save-the-date"
        aria-label="Save the Date and Countdown"
        className="px-4 py-8 sm:py-10"
      >
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-6">
            <h2
              dir={lang === 'ur' ? 'rtl' : 'ltr'}
              className={`gold-foil-text-light ${
                lang === 'ur' ? 'urdu-text text-3xl sm:text-4xl font-bold' : 'font-serif text-3xl sm:text-4xl'
              }`}
            >
              {UI_COPY.saveDate.heading[lang]}
            </h2>

            <div className="mt-3">
              <InteractiveGuideHint
                text={
                  !isRevealed
                    ? UI_COPY.saveDate.storyPausedHint[lang]
                    : UI_COPY.saveDate.hijriSwitchHint[lang]
                }
                lang={lang}
                variant="dark"
                className={!isRevealed && isWaitingForTap ? 'ring-2 ring-[#fae0d4]/70' : ''}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div
              className={`save-date-card rounded-3xl border bg-cream-arch p-6 sm:p-7 text-[#2a1916] shadow-lg flex flex-col items-center justify-between text-center transition-shadow ${
                isWaitingForTap && !isRevealed
                  ? 'border-[#fae0d4] ring-2 ring-[#c58976]/80 shadow-[0_0_40px_rgba(231,185,167,0.3)]'
                  : 'border-[#c58976]/75'
              }`}
            >
              <div className="w-full flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7a3f30]">
                  <CalendarHeart className="h-4 w-4" />
                  {config.event.title[lang]}
                </span>

                <div
                  role="group"
                  aria-label="Calendar format"
                  className="inline-flex rounded-full border border-[#c58976]/75 bg-[#fffaf5] p-0.5 text-[11px]"
                >
                  <button
                    type="button"
                    onClick={handleSelectGregorian}
                    aria-pressed={calendarFormat === 'gregorian'}
                    className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                      calendarFormat === 'gregorian'
                        ? 'bg-[#2a1916] text-[#fae0d4]'
                        : 'text-[#5a3b32] hover:text-[#2a1916]'
                    }`}
                  >
                    {UI_COPY.saveDate.gregorian[lang]}
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectHijri}
                    aria-pressed={calendarFormat === 'hijri'}
                    className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                      calendarFormat === 'hijri'
                        ? 'bg-[#2a1916] text-[#fae0d4]'
                        : 'text-[#5a3b32] hover:text-[#2a1916]'
                    }`}
                  >
                    {UI_COPY.saveDate.hijri[lang]}
                  </button>
                </div>
              </div>

              <div className="relative w-60 sm:w-68 rounded-t-[135px] rounded-b-2xl border border-[#c58976] bg-[#fffaf5]/90 px-6 py-8 my-2">
                {!isRevealed ? (
                  <button
                    ref={sealButtonRef}
                    type="button"
                    onClick={handleRevealDate}
                    aria-label={UI_COPY.saveDate.tapRevealTitle[lang]}
                    className="group relative flex flex-col items-center justify-center w-full py-3 text-center cursor-pointer will-change-transform"
                  >
                    <span className="relative flex h-16 w-16 items-center justify-center">
                      <span
                        ref={rippleRingRef}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full border-2 border-[#c58976]"
                      />
                      <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#fae0d4] via-[#c58976] to-[#7a3f30] text-[#2a1916] shadow-lg">
                        <Eye className="h-7 w-7" />
                      </span>
                    </span>
                    <span
                      dir={lang === 'ur' ? 'rtl' : 'ltr'}
                      className={`mt-4 font-semibold text-[#2a1916] ${
                        lang === 'ur' ? 'urdu-text text-base' : 'font-serif text-lg'
                      }`}
                    >
                      {UI_COPY.saveDate.tapRevealTitle[lang]}
                    </span>
                    <span
                      dir={lang === 'ur' ? 'rtl' : 'ltr'}
                      className={`mt-1 text-xs text-[#5a3b32] ${lang === 'ur' ? 'urdu-text' : ''}`}
                    >
                      {UI_COPY.saveDate.tapRevealSub[lang]}
                    </span>
                  </button>
                ) : (
                  <div ref={revealedCardRef} className="flex flex-col items-center">
                    {calendarFormat === 'gregorian' ? (
                      <>
                        <span className="font-serif text-5xl font-bold text-[#2a1916] leading-none">
                          {calendarMeta.dayPart}
                        </span>
                        <span className="mt-1 font-serif text-2xl font-semibold text-[#7a3f30]">
                          {calendarMeta.monthPart} · {calendarMeta.yearPart}
                        </span>
                        <span
                          dir={lang === 'ur' ? 'rtl' : 'ltr'}
                          className={`mt-2 text-xs text-[#5a3b32] ${lang === 'ur' ? 'urdu-text text-sm' : ''}`}
                        >
                          {config.event.displayDate[lang]}
                        </span>
                      </>
                    ) : (
                      <>
                        <MoonStar className="h-6 w-6 text-[#8d4f3e] mb-2" />
                        <span
                          dir={lang === 'ur' ? 'rtl' : 'ltr'}
                          className={`font-semibold text-[#2a1916] leading-snug ${
                            lang === 'ur' ? 'urdu-text text-lg' : 'font-serif text-xl'
                          }`}
                        >
                          {config.event.hijriDate[lang]}
                        </span>
                      </>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7a3f30]">
                      <Sparkles className="h-3 w-3" /> InshaAllah
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-2 w-full">
                <FloralCandlesBase />
              </div>
            </div>

            <div className="save-date-card rounded-3xl border border-[#c58976]/75 bg-cream-arch p-6 sm:p-7 text-[#2a1916] shadow-lg flex flex-col justify-between">
              <div>
                <div className="text-center mb-4">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-[0.14em] text-[#2a1916]">
                    {calendarMeta.monthLabel}
                  </h3>
                  <p className="text-xs font-semibold text-[#7a3f30] mt-0.5">
                    {config.event.displayTime[lang]} · {config.event.venueName[lang]}
                  </p>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-[#7a3f30] mb-2">
                  {WEEKDAYS.map((d, idx) => (
                    <div key={idx} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs sm:text-sm">
                  {calendarMeta.emptySlots.map((_, idx) => (
                    <div key={`empty-${idx}`} aria-hidden="true" />
                  ))}

                  {calendarMeta.daysList.map((day) => {
                    const isBarat = day === calendarMeta.baratDay;
                    return (
                      <div
                        key={day}
                        aria-label={isBarat ? `${day}: ${config.event.title[lang]}` : String(day)}
                        className={`relative flex h-9 sm:h-10 items-center justify-center rounded-full transition-colors ${
                          isBarat
                            ? 'bg-[#2a1916] text-[#fae0d4] font-bold shadow-md ring-2 ring-[#c58976]'
                            : 'text-[#2a1916] hover:bg-[#ecd6c3]'
                        }`}
                      >
                        <span>{day}</span>
                        {isBarat && (
                          <Heart
                            aria-hidden="true"
                            className="absolute -top-1 -right-1 h-3.5 w-3.5 fill-[#c58976] text-[#c58976]"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <CountdownTicker
                dateISO={config.event.dateISO}
                startTime={config.event.startTime}
                lang={lang}
              />
            </div>
          </div>
        </div>
      </section>
    );
  },
);

export { SaveTheDateSection };
export default SaveTheDateSection;
