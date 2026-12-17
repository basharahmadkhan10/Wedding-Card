import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Heart, Sparkles } from 'lucide-react';
import { UI_COPY, type Language } from '../data/weddingData';
import { InteractiveGuideHint } from './InteractiveGuideHint';
import { OrnamentalDivider } from './IslamicMotifs';

gsap.registerPlugin(ScrollTrigger);

interface QuranDuaCardProps {
  lang: Language;
  isWaitingForTap?: boolean;
  onBlessed?: () => void;
}

export const QuranDuaCard: React.FC<QuranDuaCardProps> = memo(
  ({ lang, isWaitingForTap = false, onBlessed }) => {
    const cardRef = useRef<HTMLDivElement | null>(null);
    const toastRef = useRef<HTMLDivElement | null>(null);
    const ameenBtnRef = useRef<HTMLButtonElement | null>(null);

    const [ameenCount, setAmeenCount] = useState<number>(100);
    const [hasBlessed, setHasBlessed] = useState(false);

    useEffect(() => {
      let cancelled = false;
      fetch('/api/blessings')
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
        .then((data: { count?: number }) => {
          if (!cancelled && typeof data.count === 'number' && data.count >= 100) {
            setAmeenCount(data.count);
          }
        })
        .catch(() => undefined);

      return () => {
        cancelled = true;
      };
    }, []);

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
              start: 'top 86%',
              once: true,
            },
          },
        );
      }, cardRef);

      return () => ctx.revert();
    }, []);

    // Gentle pulse on Say Ameen button while story waits for guest blessing
    useEffect(() => {
      const btnEl = ameenBtnRef.current;
      if (!isWaitingForTap || !btnEl) return;
      const tween = gsap.to(btnEl, {
        scale: 1.07,
        duration: 0.75,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });
      return () => {
        tween.kill();
        gsap.set(btnEl, { scale: 1 });
      };
    }, [isWaitingForTap]);

    const handleSayAmeen = useCallback(() => {
      setAmeenCount((prev) => prev + 1);
      setHasBlessed(true);
      onBlessed?.();

      if (toastRef.current) {
        gsap.killTweensOf(toastRef.current);
        gsap.fromTo(
          toastRef.current,
          { opacity: 1, y: 0, scale: 0.85 },
          { opacity: 0, y: -34, scale: 1.15, duration: 0.9, ease: 'power2.out', force3D: true },
        );
      }

      fetch('/api/blessings', { method: 'POST' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { count?: number } | null) => {
          if (data && typeof data.count === 'number') {
            setAmeenCount(data.count);
          }
        })
        .catch(() => undefined);
    }, [onBlessed]);

    return (
      <section id="chapter-quran" aria-label="Quranic Blessing and Dua" className="px-4 py-6">
        <div
          ref={cardRef}
          className={`mx-auto max-w-3xl rounded-3xl border bg-[#1b1211] px-6 py-8 sm:px-10 sm:py-10 text-center text-[#faf0e6] transition-shadow ${
            isWaitingForTap
              ? 'border-[#fae0d4] ring-2 ring-[#c58976]/80 shadow-[0_0_40px_rgba(231,185,167,0.28)]'
              : 'border-[#c58976]/65 shadow-[0_20px_50px_-15px_rgba(197,137,118,0.2)]'
          }`}
        >
          <p dir="rtl" lang="ar" className="font-arabic text-3xl sm:text-4xl text-[#fae0d4] leading-relaxed">
            {UI_COPY.quran.arabic}
          </p>
          <p
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`mt-2 text-[#fcf5ee] ${
              lang === 'ur' ? 'urdu-text text-xl sm:text-2xl' : 'font-serif italic text-xl sm:text-2xl'
            }`}
          >
            {UI_COPY.quran.translation[lang]}
          </p>
          <p
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`mt-1 text-xs uppercase tracking-[0.2em] text-[#e7b9a7] ${
              lang === 'ur' ? 'urdu-text text-xs tracking-normal' : ''
            }`}
          >
            {UI_COPY.quran.reference[lang]}
          </p>

          <OrnamentalDivider className="my-6" />

          <p dir="rtl" lang="ar" className="font-arabic text-xl sm:text-2xl text-[#f6d5c5] leading-loose">
            {UI_COPY.quran.duaArabic}
          </p>
          <p
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className={`mt-2 mx-auto max-w-xl text-[#f3dfd3] leading-relaxed ${
              lang === 'ur' ? 'urdu-text text-sm sm:text-base' : 'text-xs sm:text-sm'
            }`}
          >
            {UI_COPY.quran.duaTranslation[lang]}
          </p>

          <div className="mt-6 flex flex-col items-center gap-3">
            {(!hasBlessed || isWaitingForTap) && (
              <InteractiveGuideHint
                text={UI_COPY.quran.ameenStoryHint[lang]}
                lang={lang}
                variant="dark"
                className={isWaitingForTap ? 'ring-2 ring-[#fae0d4]/60' : ''}
              />
            )}

            <div className="relative">
              <button
                ref={ameenBtnRef}
                type="button"
                onClick={handleSayAmeen}
                aria-pressed={hasBlessed}
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#b57360] via-[#f5d5c6] to-[#a96754] px-6 py-2.5 text-xs sm:text-sm font-bold text-[#1b1211] shadow-lg hover:brightness-105 active:scale-95 transition-transform cursor-pointer will-change-transform"
              >
                <Heart className={`h-4 w-4 ${hasBlessed ? 'fill-[#1b1211]' : ''}`} />
                <span className={lang === 'ur' ? 'urdu-text text-xs sm:text-sm' : ''}>
                  {hasBlessed ? UI_COPY.quran.ameenBtnDone[lang] : UI_COPY.quran.ameenBtn[lang]}
                </span>
                <span className="rounded-full bg-[#1b1211]/15 px-2.5 py-0.5 text-xs font-bold tabular-nums">
                  {ameenCount}
                </span>
              </button>

              <div
                ref={toastRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 flex items-center gap-1 text-[#fae0d4] text-xs font-semibold whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{UI_COPY.quran.thankYouToast[lang]}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  },
);

export default QuranDuaCard;
