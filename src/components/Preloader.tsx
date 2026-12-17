import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BARAT_WEDDING, UI_COPY, type Language } from '../data/weddingData';
import { HangingLantern, IslamicStarMedallion } from './IslamicMotifs';
import { LanguageToggle } from './LanguageToggle';

interface PreloaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ lang, onChangeLang, onComplete }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftGateRef = useRef<HTMLDivElement | null>(null);
  const rightGateRef = useRef<HTMLDivElement | null>(null);
  const starRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const greetingRef = useRef<HTMLParagraphElement | null>(null);
  const percentRef = useRef<HTMLSpanElement | null>(null);
  const coupleTeaserRef = useRef<HTMLDivElement | null>(null);

  const [greetingIndex, setGreetingIndex] = useState(0);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGGeometryElement>('.preloader-draw-path');
      paths.forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : 240;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(p, {
          strokeDashoffset: 0,
          duration: 1.9,
          delay: 0.35,
          ease: 'power2.out',
        });
      });

      gsap.to(starRef.current, {
        rotation: 360,
        duration: 20,
        repeat: -1,
        ease: 'none',
        force3D: true,
      });

      gsap.to('.preloader-lantern', {
        rotation: 2.8,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        transformOrigin: 'top center',
        force3D: true,
      });

      const counter = { val: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            opacity: 0,
            duration: 0.65,
            ease: 'power2.inOut',
            force3D: true,
            onComplete: () => onCompleteRef.current(),
          });
        },
      });

      tl.to(
        leftGateRef.current,
        { xPercent: -100, duration: 1.4, ease: 'power3.inOut', force3D: true },
        0.1,
      )
        .to(
          rightGateRef.current,
          { xPercent: 100, duration: 1.4, ease: 'power3.inOut', force3D: true },
          0.1,
        )
        .fromTo(
          '.preloader-intro-item',
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.22,
            ease: 'power3.out',
            force3D: true,
          },
          0.4,
        )
        .to(
          barRef.current,
          { scaleX: 1, duration: 6.1, ease: 'power1.inOut', force3D: true },
          0.35,
        )
        .to(
          counter,
          {
            val: 100,
            duration: 6.1,
            ease: 'power1.inOut',
            onUpdate: () => {
              if (percentRef.current) {
                percentRef.current.textContent = `${Math.round(counter.val)}%`;
              }
            },
          },
          0.35,
        )
        .call(() => setGreetingIndex(1), undefined, 2.3)
        .call(() => setGreetingIndex(2), undefined, 4.5)
        .fromTo(
          coupleTeaserRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out', force3D: true },
          4.5,
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!greetingRef.current) return;
    gsap.fromTo(
      greetingRef.current,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', force3D: true },
    );
  }, [greetingIndex, lang]);

  const currentGreeting = UI_COPY.preloader.greetings[greetingIndex] ?? UI_COPY.preloader.greetings[0];

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Loading wedding invitation"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-onyx-luxury px-6 overflow-hidden"
    >
      {/* Parting Velvet Gates */}
      <div
        ref={leftGateRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 w-1/2 z-40 bg-[#0e0909] border-r border-[#c58976]/45 will-change-transform"
      />
      <div
        ref={rightGateRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-0 w-1/2 z-40 bg-[#0e0909] border-l border-[#c58976]/45 will-change-transform"
      />

      <div className="fixed top-4 right-4 mr-12 sm:mr-14 md:mr-16 z-50">
        <LanguageToggle lang={lang} onChange={onChangeLang} />
      </div>

      <HangingLantern
        size={44}
        className="preloader-lantern absolute top-0 left-3 sm:left-8 md:left-14 opacity-90"
      />
      <HangingLantern
        size={38}
        className="preloader-lantern absolute top-0 right-3 sm:right-6 md:right-10 opacity-85"
      />

      <div className="relative z-20 flex flex-col items-center text-center max-w-sm">
        <div ref={starRef} className="mb-5 will-change-transform">
          <IslamicStarMedallion size={86} />
        </div>

        <p
          dir="rtl"
          lang="ar"
          className="preloader-intro-item font-arabic text-2xl sm:text-3xl text-[#fae0d4] leading-relaxed"
        >
          {UI_COPY.preloader.salamArabic}
        </p>

        <p
          ref={greetingRef}
          dir={lang === 'ur' ? 'rtl' : 'ltr'}
          lang={lang}
          className={`preloader-intro-item mt-2 min-h-[2.6rem] flex items-center justify-center text-[#faf0e6] ${
            lang === 'ur' ? 'urdu-text text-base sm:text-lg' : 'font-serif italic text-lg'
          }`}
        >
          {currentGreeting[lang]}
        </p>

        <div ref={coupleTeaserRef} style={{ opacity: 0 }} className="mt-3 w-full">
          <div
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5"
          >
            <span
              className={`gold-foil-text-light leading-snug ${
                lang === 'ur' ? 'urdu-text text-2xl sm:text-3xl font-bold' : 'font-script text-4xl sm:text-5xl'
              }`}
            >
              {BARAT_WEDDING.bride.firstName[lang]}
            </span>
            <span className="font-serif italic text-lg sm:text-xl text-[#e7b9a7]">
              &amp;
            </span>
            <span
              className={`gold-foil-text-light leading-snug ${
                lang === 'ur' ? 'urdu-text text-2xl sm:text-3xl font-bold' : 'font-script text-4xl sm:text-5xl'
              }`}
            >
              {BARAT_WEDDING.groom.firstName[lang]}
            </span>
          </div>
        </div>

        <div className="preloader-intro-item mt-5 w-52 sm:w-60">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#c58976]/25">
            <div
              ref={barRef}
              style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#9f5c49] via-[#fae0d4] to-[#c58976]"
            />
          </div>
          <p className="mt-2 text-center text-[11px] tracking-[0.2em] text-[#e7b9a7] tabular-nums">
            <span ref={percentRef}>0%</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCompleteRef.current()}
          className="preloader-intro-item mt-6 text-xs tracking-widest uppercase text-[#faf0e6]/70 hover:text-[#fae0d4] underline underline-offset-4 transition-colors cursor-pointer"
        >
          {UI_COPY.preloader.skip[lang]}
        </button>
      </div>
    </div>
  );
};
