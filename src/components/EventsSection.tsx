import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CalendarPlus, Clock, MapPin, Shirt, Sparkles, Utensils } from 'lucide-react';
import { UI_COPY, type BaratWeddingConfig, type Language } from '../data/weddingData';
import { buildGoogleCalendarUrl, downloadBaratIcs } from '../utils/calendar';
import { InteractiveGuideHint } from './InteractiveGuideHint';
import { CoupleGoldCrest, FloralCandlesBase } from './IslamicMotifs';

gsap.registerPlugin(ScrollTrigger);

interface EventsSectionProps {
  config: BaratWeddingConfig;
  lang: Language;
}

export const EventsSection: React.FC<EventsSectionProps> = memo(({ config, lang }) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const coupleLabel = useMemo(
    () => `${config.bride.firstName.en} & ${config.groom.firstName.en} Barat`,
    [config.bride.firstName.en, config.groom.firstName.en],
  );
  const googleCalUrl = useMemo(
    () => buildGoogleCalendarUrl(config.event, coupleLabel, lang),
    [config.event, coupleLabel, lang],
  );
  const handleDownloadIcs = useCallback(
    () => downloadBaratIcs(config.event, coupleLabel, lang),
    [config.event, coupleLabel, lang],
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { y: 34, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.85,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 84%',
            once: true,
          },
        },
      );
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="barat-program"
      aria-label="Barat Reception Program"
      className="px-4 py-8 sm:py-10"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-7">
          <h2
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`gold-foil-text-light ${
              lang === 'ur' ? 'urdu-text text-3xl sm:text-4xl font-bold' : 'font-serif text-3xl sm:text-4xl'
            }`}
          >
            {UI_COPY.program.heading[lang]}
          </h2>
        </div>

        <article
          ref={cardRef}
          className="rounded-3xl border border-[#c58976]/70 bg-[#1b1211] p-6 sm:p-10 text-[#faf0e6] shadow-[0_24px_60px_-14px_rgba(197,137,118,0.2)] text-center"
        >
          <p
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`text-xs uppercase tracking-[0.22em] text-[#e7b9a7] font-semibold ${
              lang === 'ur' ? 'urdu-text text-sm tracking-normal' : ''
            }`}
          >
            {config.event.subtitle[lang]}
          </p>

          <h3
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`mt-2 gold-foil-text-light ${
              lang === 'ur' ? 'urdu-text text-3xl sm:text-4xl font-bold' : 'font-serif text-3xl sm:text-4xl font-semibold'
            }`}
          >
            {config.event.title[lang]}
          </h3>

          <div className="my-4">
            <CoupleGoldCrest
              brideInitial={config.bride.monogram}
              groomInitial={config.groom.monogram}
            />
          </div>

          <p
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`mx-auto max-w-xl text-[#f3dfd3] leading-relaxed ${
              lang === 'ur' ? 'urdu-text text-sm sm:text-base' : 'text-xs sm:text-sm'
            }`}
          >
            {config.event.description[lang]}
          </p>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
            <div className="rounded-2xl border border-[#c58976]/40 bg-[#251917] p-4 flex items-start gap-3">
              <Sparkles className="h-4 w-4 text-[#e7b9a7] shrink-0 mt-1" />
              <div dir={lang === 'ur' ? 'rtl' : 'ltr'} className="w-full">
                <p className="text-[11px] uppercase tracking-wider text-[#e7b9a7]">
                  {UI_COPY.map.dateLabel[lang]}
                </p>
                <p className={`mt-0.5 text-sm font-semibold text-[#fcf5ee] ${lang === 'ur' ? 'urdu-text' : ''}`}>
                  {config.event.displayDate[lang]}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#c58976]/40 bg-[#251917] p-4 flex items-start gap-3">
              <Clock className="h-4 w-4 text-[#e7b9a7] shrink-0 mt-1" />
              <div dir={lang === 'ur' ? 'rtl' : 'ltr'} className="w-full">
                <p className="text-[11px] uppercase tracking-wider text-[#e7b9a7]">
                  {UI_COPY.map.timeLabel[lang]}
                </p>
                <p className={`mt-0.5 text-sm font-semibold text-[#fcf5ee] ${lang === 'ur' ? 'urdu-text' : ''}`}>
                  {config.event.displayTime[lang]}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#c58976]/40 bg-[#251917] p-4 flex items-start gap-3">
              <Utensils className="h-4 w-4 text-[#e7b9a7] shrink-0 mt-1" />
              <div dir={lang === 'ur' ? 'rtl' : 'ltr'} className="w-full">
                <p className="text-[11px] uppercase tracking-wider text-[#e7b9a7]">
                  {UI_COPY.map.dinnerLabel[lang]}
                </p>
                <p className={`mt-0.5 text-sm font-semibold text-[#fcf5ee] ${lang === 'ur' ? 'urdu-text' : ''}`}>
                  {config.event.dinnerTime[lang]}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#c58976]/40 bg-[#251917] p-4 flex items-start gap-3">
              <Shirt className="h-4 w-4 text-[#e7b9a7] shrink-0 mt-1" />
              <div dir={lang === 'ur' ? 'rtl' : 'ltr'} className="w-full">
                <p className="text-[11px] uppercase tracking-wider text-[#e7b9a7]">
                  {UI_COPY.program.attireLabel[lang]}
                </p>
                <p className={`mt-0.5 text-sm font-semibold text-[#fcf5ee] ${lang === 'ur' ? 'urdu-text' : ''}`}>
                  {config.event.dressCode[lang]}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col items-center gap-3">
            <InteractiveGuideHint text={UI_COPY.program.guideTip[lang]} lang={lang} variant="dark" />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="#venue-map"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b57360] via-[#f5d5c6] to-[#a96754] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b1211] hover:brightness-105 transition-all"
              >
                <MapPin className="h-4 w-4" />
                <span>{UI_COPY.program.viewMap[lang]}</span>
              </a>

              <a
                href={googleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#c58976]/70 bg-[#251917] px-5 py-2.5 text-xs font-semibold text-[#fae0d4] hover:bg-[#31211f] transition-colors"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>{UI_COPY.program.googleCal[lang]}</span>
              </a>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className="inline-flex items-center gap-2 rounded-full border border-[#c58976]/50 px-4 py-2.5 text-xs font-medium text-[#f3dfd3] hover:border-[#fae0d4] hover:text-white transition-colors cursor-pointer"
              >
                {UI_COPY.program.appleIcs[lang]}
              </button>
            </div>
          </div>

          <div className="mt-7">
            <FloralCandlesBase />
          </div>
        </article>
      </div>
    </section>
  );
});

export default EventsSection;
