import React, { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Calendar, MapPin } from 'lucide-react';
import { UI_COPY, type BaratWeddingConfig, type Language } from '../data/weddingData';
import { FallingLeavesOverlay } from './FallingLeavesOverlay';
import {
  BismillahCalligraphy,
  FloralCandlesBase,
  FoliageCornerAccent,
  HangingLantern,
  OrnamentalDivider,
} from './IslamicMotifs';
import { LanguageToggle } from './LanguageToggle';

interface HeroArchCardProps {
  config: BaratWeddingConfig;
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

export const HeroArchCard: React.FC<HeroArchCardProps> = memo(({ config, lang, onChangeLang }) => {
  const headerRef = useRef<HTMLElement | null>(null);
  const coupleWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: 'power3.out',
          force3D: true,
        },
      );

      // Gentle cinematic couple emergence
      gsap.fromTo(
        coupleWrapRef.current,
        { scale: 0.92, y: 24, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 1.25,
          delay: 0.25,
          ease: 'power3.out',
          force3D: true,
        },
      );

      gsap.to('.hero-lantern', {
        rotation: 2.6,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        transformOrigin: 'top center',
        force3D: true,
      });

      gsap.to('.hero-candle-section .candle-flame', {
        scaleY: 1.14,
        opacity: 0.84,
        duration: 0.55,
        repeat: -1,
        yoyo: true,
        transformOrigin: 'bottom center',
      });
    }, headerRef);

    return () => ctx.revert();
  }, []);

  return (
    <header
      id="chapter-welcome"
      ref={headerRef}
      className="relative pt-14 sm:pt-12 pb-6 px-4 overflow-hidden"
    >
      {/* Top-Right Language Switcher shifted slightly left with right margin to clear the lamp */}
      <div className="fixed top-4 right-4 mr-12 sm:mr-14 md:mr-16 z-50">
        <LanguageToggle lang={lang} onChange={onChangeLang} />
      </div>

      <HangingLantern
        size={44}
        className="hero-lantern absolute top-0 left-3 sm:left-8 md:left-14 opacity-90"
      />
      <HangingLantern
        size={38}
        className="hero-lantern absolute top-0 right-3 sm:right-6 md:right-10 opacity-85"
      />

      <div className="mx-auto max-w-xl">
        <div className="relative rounded-t-[200px] sm:rounded-t-[250px] rounded-b-[28px] border border-[#c58976]/75 bg-[#1b1211] p-3 sm:p-4 shadow-[0_24px_60px_-14px_rgba(197,137,118,0.25)]">
          <FoliageCornerAccent
            side="left"
            className="absolute top-3 left-2 w-24 sm:w-32 opacity-90 z-10"
          />
          <FoliageCornerAccent
            side="right"
            className="absolute top-3 right-2 w-24 sm:w-32 opacity-90 z-10"
          />

          {/* Inner Champagne Cream Arch */}
          <div className="relative rounded-t-[186px] sm:rounded-t-[236px] rounded-b-[20px] border border-[#c58976]/80 bg-cream-arch px-5 sm:px-9 pt-12 sm:pt-16 pb-4 text-[#2a1916] overflow-hidden">
            {/* Falling Leaves Video-Style Overlay over the Couple */}
            <FallingLeavesOverlay />

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="hero-reveal">
                <BismillahCalligraphy tone="dark" />
              </div>

              <div className="hero-reveal mt-3">
                <span
                  dir={lang === 'ur' ? 'rtl' : 'ltr'}
                  className={`inline-block rounded-full bg-[#2a1916] px-4 py-1 text-[#fae0d4] ${
                    lang === 'ur'
                      ? 'urdu-text text-sm'
                      : 'text-[11px] font-semibold uppercase tracking-[0.2em]'
                  }`}
                >
                  {UI_COPY.hero.invitedRibbon[lang]}
                </span>
              </div>

              {/* Animated Couple Artwork inside Arch */}
              <div ref={coupleWrapRef} className="relative mt-4 w-56 sm:w-64 mx-auto will-change-transform">
                <div className="overflow-hidden rounded-t-full border border-[#c58976]/55 bg-[#faf2e8] shadow-sm">
                  <picture>
                    <source srcSet="/images/couple-illustration.webp" type="image/webp" />
                    <img
                      src="/images/couple-illustration.jpg"
                      alt={`${config.bride.firstName[lang]} & ${config.groom.firstName[lang]}`}
                      width={640}
                      height={853}
                      decoding="async"
                      className="w-full h-auto object-cover mix-blend-multiply"
                    />
                  </picture>
                </div>
              </div>

              {/* Bride & Groom Clean Typography */}
              <div className="hero-reveal mt-4">
                <h1
                  dir={lang === 'ur' ? 'rtl' : 'ltr'}
                  className={`gold-foil-text px-2 ${
                    lang === 'ur'
                      ? 'urdu-text text-4xl sm:text-5xl font-bold'
                      : 'font-script text-5xl sm:text-6xl leading-tight'
                  }`}
                >
                  {config.bride.firstName[lang]}
                </h1>
                <p
                  dir={lang === 'ur' ? 'rtl' : 'ltr'}
                  className={`text-[#5a3b32] ${
                    lang === 'ur' ? 'urdu-text text-xs sm:text-sm' : 'font-serif italic text-sm'
                  }`}
                >
                  {config.bride.parentsLine[lang]}
                </p>
              </div>

              <div className="hero-reveal my-1.5 flex items-center gap-3 text-[#7a3f30]">
                <span className="h-[1px] w-7 bg-[#c58976]" />
                <span className={lang === 'ur' ? 'urdu-text text-lg font-semibold' : 'font-serif italic text-xl font-semibold'}>
                  {UI_COPY.hero.wedsLabel[lang]}
                </span>
                <span className="h-[1px] w-7 bg-[#c58976]" />
              </div>

              <div className="hero-reveal">
                <p
                  dir={lang === 'ur' ? 'rtl' : 'ltr'}
                  className={`gold-foil-text px-2 ${
                    lang === 'ur'
                      ? 'urdu-text text-4xl sm:text-5xl font-bold'
                      : 'font-script text-5xl sm:text-6xl leading-tight'
                  }`}
                >
                  {config.groom.firstName[lang]}
                </p>
                <p
                  dir={lang === 'ur' ? 'rtl' : 'ltr'}
                  className={`text-[#5a3b32] ${
                    lang === 'ur' ? 'urdu-text text-xs sm:text-sm' : 'font-serif italic text-sm'
                  }`}
                >
                  {config.groom.parentsLine[lang]}
                </p>
              </div>

              <OrnamentalDivider className="hero-reveal my-4" />

              {/* Clean Date & Venue Pill */}
              <div className="hero-reveal inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-[#c58976]/65 bg-[#fffaf5]/95 px-4 py-2.5 shadow-sm">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2a1916]">
                  <Calendar className="h-3.5 w-3.5 text-[#8d4f3e]" />
                  {config.event.displayDate[lang]}
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-[#c58976]">
                  •
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2a1916]">
                  <MapPin className="h-3.5 w-3.5 text-[#8d4f3e]" />
                  {config.event.venueName[lang]}
                </span>
              </div>

              <div className="hero-candle-section mt-5 w-full">
                <FloralCandlesBase />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
});
