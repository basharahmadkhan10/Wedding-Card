import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { ArrowRight } from 'lucide-react';
import { UI_COPY, type BaratWeddingConfig, type Language } from '../data/weddingData';
import {
  BismillahCalligraphy,
  FloralCandlesBase,
  FoliageCornerAccent,
  HangingLantern,
} from './IslamicMotifs';
import { LanguageToggle } from './LanguageToggle';

interface EnvelopeStageProps {
  config: BaratWeddingConfig;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onStartMusic: () => void;
  onOpenComplete: () => void;
}

export const EnvelopeStage: React.FC<EnvelopeStageProps> = ({
  config,
  lang,
  onChangeLang,
  onStartMusic,
  onOpenComplete,
}) => {
  const [isOpening, setIsOpening] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const floatWrapperRef = useRef<HTMLDivElement | null>(null);
  const envelopePocketGroupRef = useRef<HTMLDivElement | null>(null);
  const floorShadowRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const innerCardRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLButtonElement | null>(null);
  const videoBarRef = useRef<HTMLDivElement | null>(null);
  const videoProgressWrapRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const onOpenCompleteRef = useRef(onOpenComplete);
  useEffect(() => {
    onOpenCompleteRef.current = onOpenComplete;
  }, [onOpenComplete]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Paper starts tucked neatly inside the envelope pocket behind the front fold
      gsap.set(innerCardRef.current, {
        opacity: 0,
        y: 28,
        scale: 0.78,
        rotation: -2,
        zIndex: 15,
      });
      gsap.set('.env-card-seq', { opacity: 0, y: 16 });

      gsap.fromTo(
        stageRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.75, ease: 'power2.out' },
      );

      // Floating airborne envelope motion
      gsap.to(floatWrapperRef.current, {
        y: -16,
        rotation: 1.3,
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });

      gsap.to(floorShadowRef.current, {
        scaleX: 0.84,
        opacity: 0.25,
        duration: 2.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });

      gsap.to('.env-lantern', {
        rotation: 2.6,
        duration: 2.7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        transformOrigin: 'top center',
        force3D: true,
      });

      gsap.to(sealRef.current, {
        scale: 1.07,
        duration: 1.25,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });
    }, stageRef);

    return () => {
      tlRef.current?.kill();
      ctx.revert();
    };
  }, []);

  const handleSkipToCard = () => {
    tlRef.current?.kill();
    onOpenCompleteRef.current();
  };

  // Cinematic sequence: Flap opens -> Paper rises out from behind -> Flies forward to front -> Unfolds info
  const triggerOpenSequence = () => {
    if (isOpening) return;
    setIsOpening(true);
    onStartMusic();

    gsap.killTweensOf([floatWrapperRef.current, floorShadowRef.current, sealRef.current]);

    const tl = gsap.timeline({
      onComplete: () => {
        onOpenCompleteRef.current();
      },
    });
    tlRef.current = tl;

    // 0.0s - 0.8s: Settle airborne envelope & pop wax seal
    tl.to(
      floatWrapperRef.current,
      { y: 0, rotation: 0, duration: 0.55, ease: 'power2.out', force3D: true },
      0,
    )
      .to(floorShadowRef.current, { opacity: 0, duration: 0.45 }, 0)
      .to(
        sealRef.current,
        { scale: 1.28, rotation: 25, duration: 0.28, ease: 'power2.out', force3D: true },
        0.1,
      )
      .to(
        sealRef.current,
        { scale: 0, opacity: 0, rotation: 110, duration: 0.42, ease: 'back.in(1.6)', force3D: true },
        0.38,
      )

      // 0.75s - 2.05s: Smoothly open top flap (clean blank lining, zero upside-down text)
      .to(
        flapRef.current,
        { rotationX: -172, duration: 1.3, ease: 'power2.inOut', force3D: true },
        0.75,
      )
      .set(flapRef.current, { zIndex: 5 }, 1.4)

      // 1.85s - 3.05s: Paper emerges upward from INSIDE behind the pocket (zIndex: 15)
      .to(
        innerCardRef.current,
        {
          opacity: 1,
          y: -175,
          scale: 0.86,
          rotation: -3.5,
          duration: 1.2,
          ease: 'power2.out',
          force3D: true,
        },
        1.85,
      )

      // 3.05s - 4.3s: Paper flies in an arc from BEHIND to FRONT (peechhe se aage!) while envelope recedes
      .set(innerCardRef.current, { zIndex: 45 }, 3.05)
      .to(
        envelopePocketGroupRef.current,
        {
          y: 120,
          scale: 0.82,
          opacity: 0,
          duration: 1.15,
          ease: 'power2.inOut',
          force3D: true,
        },
        3.05,
      )
      .to(
        innerCardRef.current,
        {
          y: -24,
          scale: 1.04,
          rotation: 0,
          duration: 1.2,
          ease: 'power3.out',
          force3D: true,
        },
        3.05,
      )
      .call(
        () => {
          confetti({
            particleCount: 52,
            spread: 72,
            origin: { y: 0.55 },
            colors: ['#c58976', '#fae0d4', '#fcf5ee'],
          });
        },
        undefined,
        3.4,
      )

      // 4.0s - 7.1s: Paper reveals & displays all invitation info sequentially
      .to(
        '.env-card-seq',
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.58,
          ease: 'power3.out',
          force3D: true,
        },
        4.0,
      )
      .to(
        '.candle-flame',
        {
          scaleY: 1.14,
          opacity: 0.85,
          duration: 0.55,
          repeat: 8,
          yoyo: true,
          transformOrigin: 'bottom center',
        },
        4.4,
      )
      .to(videoProgressWrapRef.current, { opacity: 1, duration: 0.4 }, 3.9)
      .to(
        videoBarRef.current,
        { scaleX: 1, duration: 5.5, ease: 'none', force3D: true },
        3.9,
      )
      .to(
        stageRef.current,
        { opacity: 0, duration: 0.65, ease: 'power2.inOut', force3D: true },
        9.4,
      );
  };

  return (
    <section
      ref={stageRef}
      aria-label="Wedding Invitation Envelope"
      className="relative min-h-screen w-full flex flex-col items-center justify-center bg-onyx-luxury px-4 py-10 overflow-hidden"
    >
      <div className="fixed top-4 right-4 mr-12 sm:mr-14 md:mr-16 z-50">
        <LanguageToggle lang={lang} onChange={onChangeLang} />
      </div>

      <HangingLantern
        size={44}
        className="env-lantern absolute top-0 left-3 sm:left-8 md:left-14 opacity-90"
      />
      <HangingLantern
        size={38}
        className="env-lantern absolute top-0 right-3 sm:right-6 md:right-10 opacity-85"
      />

      <div className="relative w-full max-w-[440px] z-20">
        <div
          ref={floatWrapperRef}
          onClick={!isOpening ? triggerOpenSequence : undefined}
          className={`relative mx-auto w-full will-change-transform ${
            !isOpening ? 'cursor-pointer' : ''
          }`}
        >
          {/* Emerging Invitation Paper Sheet (emerges from behind envelope, flies forward to front) */}
          <div
            ref={innerCardRef}
            style={{ zIndex: 15, opacity: 0 }}
            className="absolute inset-x-2 sm:inset-x-3 -top-12 rounded-t-[135px] rounded-b-2xl border-2 border-[#c58976] bg-cream-arch px-5 py-6 text-center text-[#2a1916] shadow-[0_28px_70px_rgba(0,0,0,0.78)] will-change-transform"
          >
            <div className="env-card-seq">
              <BismillahCalligraphy tone="dark" />
            </div>

            <div className="env-card-seq mt-3">
              <span
                dir={lang === 'ur' ? 'rtl' : 'ltr'}
                className={`inline-block rounded-full bg-[#2a1916] px-4 py-1 text-[#fae0d4] ${
                  lang === 'ur'
                    ? 'urdu-text text-xs sm:text-sm'
                    : 'text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em]'
                }`}
              >
                {UI_COPY.envelope.headline[lang]}
              </span>
            </div>

            <div className="env-card-seq mt-3 flex justify-center">
              <div className="h-32 w-28 overflow-hidden rounded-t-full border border-[#c58976]/60 bg-[#faf2e8]">
                <picture>
                  <source srcSet="/images/couple-illustration.webp" type="image/webp" />
                  <img
                    src="/images/couple-illustration.jpg"
                    alt={`${config.bride.firstName[lang]} & ${config.groom.firstName[lang]}`}
                    width={640}
                    height={853}
                    decoding="async"
                    className="h-full w-full object-cover object-top mix-blend-multiply"
                  />
                </picture>
              </div>
            </div>

            <div className="env-card-seq mt-2">
              <div
                dir={lang === 'ur' ? 'rtl' : 'ltr'}
                className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5"
              >
                <span
                  className={`gold-foil-text leading-snug ${
                    lang === 'ur' ? 'urdu-text text-2xl sm:text-3xl font-bold' : 'font-script text-3xl sm:text-4xl'
                  }`}
                >
                  {config.bride.firstName[lang]}
                </span>
                <span className="font-serif italic text-base sm:text-lg text-[#7a3f30]">
                  &amp;
                </span>
                <span
                  className={`gold-foil-text leading-snug ${
                    lang === 'ur' ? 'urdu-text text-2xl sm:text-3xl font-bold' : 'font-script text-3xl sm:text-4xl'
                  }`}
                >
                  {config.groom.firstName[lang]}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#7a3f30]">
                {config.event.displayDate[lang]} · {config.event.displayTime[lang]}
              </p>
            </div>

            <div className="env-card-seq mt-2">
              <FloralCandlesBase className="max-w-[240px]" />
            </div>
          </div>

          {/* 3D Champagne Silk & Rose-Gold Envelope Shell */}
          <div
            ref={envelopePocketGroupRef}
            className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl border-2 border-[#c58976]/85 bg-cream-arch shadow-[0_28px_65px_-12px_rgba(197,137,118,0.35)] perspective-1200 will-change-transform"
          >
            {/* Dark satin inner lining visible once flap opens */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1/2 rounded-t-2xl bg-gradient-to-b from-[#d8bba6] to-[#edd8c8] z-10 pointer-events-none"
              style={{ clipPath: 'polygon(0 0, 100% 0, 50% 95%)' }}
            />

            {/* Envelope Pocket & In-Envelope Typography */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl overflow-hidden z-20 pointer-events-none"
            >
              <div
                className="absolute inset-0 bg-gradient-to-br from-[#f8ece0] via-[#efe0d0] to-[#e4cab7]"
                style={{ clipPath: 'polygon(0 0, 50% 52%, 0 100%)' }}
              />
              <div
                className="absolute inset-0 bg-gradient-to-bl from-[#f8ece0] via-[#efe0d0] to-[#e4cab7]"
                style={{ clipPath: 'polygon(100% 0, 50% 52%, 100% 100%)' }}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#e2c6b3] via-[#f4e5d7] to-[#fcf5ee] border-t border-[#c58976]/60"
                style={{ clipPath: 'polygon(0 100%, 50% 42%, 100% 100%)' }}
              />

              <FoliageCornerAccent side="left" className="absolute -bottom-2 -left-2 w-16 sm:w-20 opacity-75" />
              <FoliageCornerAccent side="right" className="absolute -bottom-2 -right-2 w-16 sm:w-20 opacity-75" />

              {/* All invitation copy lives right-side-up on the envelope pocket */}
              <div className="absolute inset-x-3 bottom-3 sm:bottom-4 text-center text-[#2a1916]">
                <p
                  dir={lang === 'ur' ? 'rtl' : 'ltr'}
                  className={`font-semibold text-[#7a3f30] ${
                    lang === 'ur'
                      ? 'urdu-text text-xs sm:text-sm'
                      : 'text-[10px] sm:text-xs uppercase tracking-[0.18em]'
                  }`}
                >
                  {UI_COPY.envelope.headline[lang]}
                </p>
                <div
                  dir={lang === 'ur' ? 'rtl' : 'ltr'}
                  className="mt-0.5 flex items-center justify-center gap-1.5"
                >
                  <span
                    className={`gold-foil-text leading-snug ${
                      lang === 'ur'
                        ? 'urdu-text text-lg sm:text-xl font-bold'
                        : 'font-script text-[26px] sm:text-[32px]'
                    }`}
                  >
                    {config.bride.firstName[lang]}
                  </span>
                  <span className="font-serif italic text-sm sm:text-base text-[#7a3f30]">
                    &amp;
                  </span>
                  <span
                    className={`gold-foil-text leading-snug ${
                      lang === 'ur'
                        ? 'urdu-text text-lg sm:text-xl font-bold'
                        : 'font-script text-[26px] sm:text-[32px]'
                    }`}
                  >
                    {config.groom.firstName[lang]}
                  </span>
                </div>
              </div>
            </div>

            {/* Clean Blank Top Flap (No text on flap so nothing flips upside-down!) */}
            <div
              ref={flapRef}
              aria-hidden="true"
              style={{
                transformOrigin: 'top center',
                clipPath: 'polygon(0 0, 100% 0, 50% 56%)',
                zIndex: 30,
                backfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 rounded-t-2xl bg-gradient-to-b from-[#fffaf5] via-[#f4e4d6] to-[#e6cbb7] border-b border-[#c58976]/85 pointer-events-none will-change-transform"
            />

            {/* Interactive Rose-Gold Wax Seal */}
            <div className="absolute inset-0 z-40 flex items-center justify-center -translate-y-1">
              <button
                ref={sealRef}
                type="button"
                disabled={isOpening}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerOpenSequence();
                }}
                aria-label={UI_COPY.envelope.tapButton[lang]}
                className="group relative flex h-20 w-20 sm:h-22 sm:w-22 items-center justify-center rounded-full bg-gradient-to-br from-[#fae0d4] via-[#c58976] to-[#7a3f30] p-1 shadow-[0_12px_28px_rgba(122,63,48,0.45)] ring-4 ring-[#fcf5ee]/85 cursor-pointer will-change-transform"
              >
                <span className="flex h-full w-full flex-col items-center justify-center rounded-full border border-[#fff3eb]/75 bg-[#2a1916] text-[#fae0d4]">
                  <span className="font-serif text-base sm:text-lg tracking-wider font-semibold">
                    {config.bride.monogram} &amp; {config.groom.monogram}
                  </span>
                  <span className="text-[9px] tracking-[0.18em] uppercase text-[#f3d5c8] mt-0.5">
                    {UI_COPY.envelope.sealLabel[lang]}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Breathing Ground Shadow */}
        <div
          ref={floorShadowRef}
          aria-hidden="true"
          className="mx-auto mt-6 h-4 w-3/4 rounded-full bg-[#c58976]/30 blur-md opacity-55 will-change-transform"
        />
      </div>

      {/* Reveal Progress Bar */}
      <div
        ref={videoProgressWrapRef}
        style={{ opacity: 0 }}
        className={`fixed bottom-5 inset-x-0 z-50 mx-auto max-w-xs px-4 text-center ${
          isOpening ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#c58976]/25 mb-2">
          <div
            ref={videoBarRef}
            style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
            className="h-full w-full bg-gradient-to-r from-[#9f5c49] via-[#fae0d4] to-[#c58976]"
          />
        </div>
        <button
          type="button"
          onClick={handleSkipToCard}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#fae0d4] hover:text-white cursor-pointer"
        >
          <span>{lang === 'ur' ? 'مکمل دعوت نامہ' : 'Enter Card'}</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </section>
  );
};
