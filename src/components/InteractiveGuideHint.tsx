import React, { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Pointer } from 'lucide-react';
import type { Language } from '../data/weddingData';

interface InteractiveGuideHintProps {
  text: string;
  lang: Language;
  variant?: 'dark' | 'light';
  className?: string;
}

/**
 * Animated GSAP guide pill with pulsing beacon & gentle pointer bounce
 * to ensure guests spot interactive actions (Date Seal, Calendar, Map, Accept).
 */
export const InteractiveGuideHint: React.FC<InteractiveGuideHintProps> = memo(({
  text,
  lang,
  variant = 'dark',
  className = '',
}) => {
  const pillRef = useRef<HTMLDivElement | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(pillRef.current, {
        y: -4,
        duration: 1.35,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });

      gsap.to(iconRef.current, {
        scale: 1.18,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });
    }, pillRef);

    return () => ctx.revert();
  }, []);

  const isDarkSurface = variant === 'dark';

  return (
    <div
      ref={pillRef}
      dir={lang === 'ur' ? 'rtl' : 'ltr'}
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] sm:text-xs font-medium shadow-md will-change-transform ${
        isDarkSurface
          ? 'border-[#e7b9a7]/60 bg-[#251917] text-[#fae0d4]'
          : 'border-[#8d4f3e]/50 bg-[#fffaf5] text-[#6d3729]'
      } ${lang === 'ur' ? 'urdu-text' : ''} ${className}`}
    >
      <span ref={iconRef} className="inline-flex shrink-0 text-[#c58976]" aria-hidden="true">
        <Pointer className="h-3.5 w-3.5" />
      </span>
      <span>{text}</span>
    </div>
  );
});
