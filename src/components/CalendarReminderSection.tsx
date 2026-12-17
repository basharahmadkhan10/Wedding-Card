import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BellRing, CalendarCheck2, Download, ExternalLink } from 'lucide-react';
import { UI_COPY, type BaratWeddingConfig, type Language } from '../data/weddingData';
import { buildGoogleCalendarUrl, downloadBaratIcs } from '../utils/calendar';
import { InteractiveGuideHint } from './InteractiveGuideHint';

gsap.registerPlugin(ScrollTrigger);

interface CalendarReminderSectionProps {
  config: BaratWeddingConfig;
  lang: Language;
}

export const CalendarReminderSection: React.FC<CalendarReminderSectionProps> = memo(
  ({ config, lang }) => {
    const cardRef = useRef<HTMLDivElement | null>(null);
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
        { y: 30, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: 'power3.out',
          force3D: true,
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 86%',
            once: true,
          },
        },
      );
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <section aria-label="Add to Calendar Reminders" className="px-4 py-8">
      <div
        ref={cardRef}
        className="mx-auto max-w-4xl rounded-3xl border border-[#c58976]/70 bg-[#1b1211] p-6 sm:p-10 text-[#faf0e6] shadow-xl"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div dir={lang === 'ur' ? 'rtl' : 'ltr'} className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c58976]/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#fae0d4]">
              <BellRing className="h-3.5 w-3.5 text-[#e7b9a7]" />
              {UI_COPY.calendar.badge[lang]}
            </span>
            <h2
              className={`mt-3 gold-foil-text-light ${
                lang === 'ur' ? 'urdu-text text-2xl sm:text-3xl font-bold' : 'font-serif text-2xl sm:text-3xl'
              }`}
            >
              {UI_COPY.calendar.heading[lang]}
            </h2>
            <p
              className={`mt-2 text-[#f3dfd3] leading-relaxed ${
                lang === 'ur' ? 'urdu-text text-sm' : 'text-xs sm:text-sm'
              }`}
            >
              {UI_COPY.calendar.desc[lang]}
            </p>
            <div className="mt-4">
              <InteractiveGuideHint text={UI_COPY.calendar.guideTip[lang]} lang={lang} variant="dark" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
            <a
              href={googleCalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#b57360] via-[#f5d5c6] to-[#a96754] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#1b1211] shadow-[0_0_24px_rgba(231,185,167,0.35)] hover:brightness-105 transition-all"
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>{UI_COPY.calendar.googleBtn[lang]}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#c58976]/70 bg-[#251917] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#fae0d4] hover:bg-[#31211f] transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#e7b9a7]" />
              <span>{UI_COPY.calendar.icsBtn[lang]}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
  },
);

export default CalendarReminderSection;
