import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { UI_COPY, type BaratWeddingConfig, type Language } from '../data/weddingData';
import { InteractiveGuideHint } from './InteractiveGuideHint';

gsap.registerPlugin(ScrollTrigger);

interface VenueMapSectionProps {
  config: BaratWeddingConfig;
  lang: Language;
  isWaiting5s?: boolean;
}

const VenueMapSection: React.FC<VenueMapSectionProps> = memo(({ config, lang, isWaiting5s = false }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mapBoxRef = useRef<HTMLDivElement | null>(null);

  const [copied, setCopied] = useState(false);
  const [shouldLoadIframe, setShouldLoadIframe] = useState(false);

  const isSaveData = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return Boolean(conn?.saveData);
  }, []);

  const embedUrl = useMemo(
    () =>
      `https://www.google.com/maps?q=${encodeURIComponent(
        `${config.event.venueName.en}, ${config.event.venueAddress.en}`,
      )}&ll=${config.event.mapLat},${config.event.mapLng}&z=17&output=embed`,
    [config.event.venueName.en, config.event.venueAddress.en, config.event.mapLat, config.event.mapLng],
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { y: 32, opacity: 0, scale: 0.97 },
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

  // Defer Google Maps iframe download until user scrolls close (saves bandwidth on 2G/3G)
  useEffect(() => {
    if (isSaveData || shouldLoadIframe || !mapBoxRef.current) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadIframe(true);
          io.disconnect();
        }
      },
      { rootMargin: '250px' },
    );

    io.observe(mapBoxRef.current);
    return () => io.disconnect();
  }, [isSaveData, shouldLoadIframe]);

  const handleCopyAddress = useCallback(async () => {
    const fullText = `${config.event.venueName[lang]}, ${config.event.venueAddress[lang]}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  }, [config.event.venueName, config.event.venueAddress, lang]);

  const handleLoadMapManually = useCallback(() => setShouldLoadIframe(true), []);

  return (
    <section id="venue-map" aria-label="Barat Venue and Google Map" className="px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-7">
          <h2
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`gold-foil-text-light ${
              lang === 'ur' ? 'urdu-text text-3xl sm:text-4xl font-bold' : 'font-serif text-3xl sm:text-4xl'
            }`}
          >
            {UI_COPY.map.heading[lang]}
          </h2>
        </div>

        <div
          ref={cardRef}
          className={`overflow-hidden rounded-3xl border bg-cream-arch text-[#2a1916] shadow-xl grid grid-cols-1 lg:grid-cols-12 transition-shadow ${
            isWaiting5s
              ? 'border-[#fae0d4] ring-2 ring-[#c58976]/85 shadow-[0_0_40px_rgba(231,185,167,0.3)]'
              : 'border-[#c58976]/75'
          }`}
        >
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
            <div dir={lang === 'ur' ? 'rtl' : 'ltr'}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2a1916] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#fae0d4]">
                <MapPin className="h-3.5 w-3.5 text-[#e7b9a7]" />
                {config.event.title[lang]}
              </span>

              <h3
                className={`mt-4 font-bold text-[#2a1916] ${
                  lang === 'ur' ? 'urdu-text text-2xl sm:text-3xl' : 'font-serif text-2xl sm:text-3xl'
                }`}
              >
                {config.event.venueName[lang]}
              </h3>

              <p
                className={`mt-2 text-[#5a3b32] leading-relaxed ${
                  lang === 'ur' ? 'urdu-text text-sm' : 'text-sm'
                }`}
              >
                {config.event.venueAddress[lang]}
              </p>

              <div className="mt-5 rounded-2xl border border-[#c58976]/60 bg-[#fffaf5]/90 p-4 text-xs text-[#5a3b32] space-y-1.5">
                <p>
                  <strong className="text-[#2a1916]">{UI_COPY.map.dateLabel[lang]}:</strong>{' '}
                  {config.event.displayDate[lang]}
                </p>
                <p>
                  <strong className="text-[#2a1916]">{UI_COPY.map.timeLabel[lang]}:</strong>{' '}
                  {config.event.displayTime[lang]}
                </p>
                <p>
                  <strong className="text-[#2a1916]">{UI_COPY.map.dinnerLabel[lang]}:</strong>{' '}
                  {config.event.dinnerTime[lang]}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <InteractiveGuideHint
                text={isWaiting5s ? UI_COPY.map.story5sHint[lang] : UI_COPY.map.guideTip[lang]}
                lang={lang}
                variant="light"
              />
              <div className="flex flex-wrap gap-3">
                <a
                  href={config.event.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 min-w-[160px] items-center justify-center gap-2 rounded-full bg-[#2a1916] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#fae0d4] shadow-md hover:bg-[#3b2521] transition-colors"
                >
                  <Navigation className="h-4 w-4 text-[#e7b9a7]" />
                  <span>{UI_COPY.map.openMaps[lang]}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#8d4f3e]/65 bg-[#fffaf5] px-4 py-3 text-xs font-semibold text-[#6d3729] hover:bg-[#f2ded0] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" />
                      <span>{UI_COPY.map.copied[lang]}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>{UI_COPY.map.copyAddr[lang]}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div
            ref={mapBoxRef}
            className="lg:col-span-7 min-h-[300px] sm:min-h-[360px] bg-[#251917] flex items-center justify-center"
          >
            {shouldLoadIframe ? (
              <iframe
                title={`Google Map for ${config.event.venueName.en}`}
                src={embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full min-h-[300px] sm:min-h-[360px] border-0"
                allowFullScreen
              />
            ) : (
              <div className="p-6 text-center text-[#faf0e6]">
                <MapPin className="h-8 w-8 text-[#e7b9a7] mx-auto mb-2" />
                <p className="font-serif text-lg text-[#fae0d4]">{config.event.venueName[lang]}</p>
                <p className="text-xs text-[#f3dfd3]/80 mt-1">{config.event.venueAddress[lang]}</p>
                <button
                  type="button"
                  onClick={handleLoadMapManually}
                  className="mt-4 rounded-full border border-[#c58976] px-4 py-2 text-xs font-semibold text-[#fae0d4] hover:bg-[#c58976]/20 transition-colors cursor-pointer"
                >
                  {lang === 'ur' ? 'نقشہ لوڈ کریں' : 'Load Interactive Map'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});

export { VenueMapSection };
export default VenueMapSection;
