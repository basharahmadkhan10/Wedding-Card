import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Film, Pause, Play } from 'lucide-react';
import type { Language } from '../data/weddingData';

interface StoryChapter {
  id: string;
  label: { en: string; ur: string };
}

const STORY_CHAPTERS: StoryChapter[] = [
  { id: 'chapter-welcome', label: { en: 'Invitation', ur: 'دعوت نامہ' } },
  { id: 'chapter-quran', label: { en: 'Blessing', ur: 'قرآنی دعا' } },
  { id: 'save-the-date', label: { en: 'Save Date', ur: 'تاریخ' } },
  { id: 'barat-program', label: { en: 'Nikkah', ur: 'نکاح' } },
  { id: 'venue-map', label: { en: 'Map', ur: 'مقام' } },
  { id: 'duas-rsvp', label: { en: 'Duas', ur: 'دعائیں' } },
];

interface StoryPlayerBarProps {
  lang: Language;
  isAutoPlaying: boolean;
  isWaitingForTap?: boolean;
  onToggleAutoPlay: () => void;
}

export const StoryPlayerBar: React.FC<StoryPlayerBarProps> = memo(
  ({ lang, isAutoPlaying, isWaitingForTap = false, onToggleAutoPlay }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const cachedOffsetsRef = useRef<number[]>([]);

    const measureOffsets = useCallback(() => {
      cachedOffsetsRef.current = STORY_CHAPTERS.map((ch) => {
        const el = document.getElementById(ch.id);
        return el ? el.offsetTop : Number.MAX_SAFE_INTEGER;
      });
    }, []);

    useEffect(() => {
      measureOffsets();

      const ro = new ResizeObserver(measureOffsets);
      ro.observe(document.body);
      window.addEventListener('resize', measureOffsets, { passive: true });

      let ticking = false;
      const handleScroll = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          ticking = false;
          const scrollMid = window.scrollY + window.innerHeight * 0.42;
          const offsets = cachedOffsetsRef.current;
          let current = 0;
          for (let i = 0; i < offsets.length; i++) {
            if (offsets[i] <= scrollMid) current = i;
          }
          setActiveIndex((prev) => (prev === current ? prev : current));
        });
      };

      handleScroll();
      window.addEventListener('scroll', handleScroll, { passive: true });

      return () => {
        ro.disconnect();
        window.removeEventListener('resize', measureOffsets);
        window.removeEventListener('scroll', handleScroll);
      };
    }, [measureOffsets]);

    const jumpToChapter = useCallback((id: string) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, []);

    return (
      <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 max-w-[calc(100vw-6rem)]">
        <button
          type="button"
          onClick={onToggleAutoPlay}
          aria-pressed={isAutoPlaying}
          className="inline-flex items-center gap-2 rounded-full border border-[#c58976]/75 bg-[#1d1413]/95 px-3.5 py-2.5 text-xs font-semibold text-[#fae0d4] shadow-xl hover:border-white transition-colors cursor-pointer"
        >
          {isAutoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">
            {isWaitingForTap
              ? lang === 'ur'
                ? 'مہر پر ٹیپ کریں'
                : 'Tap Date Seal'
              : isAutoPlaying
                ? lang === 'ur'
                  ? 'روکیں'
                  : 'Pause'
                : lang === 'ur'
                  ? 'چلائیں'
                  : 'Play Story'}
          </span>
        </button>

        <div
          aria-label="Story chapters"
          className="hidden md:flex items-center gap-1.5 rounded-full border border-[#c58976]/50 bg-[#1d1413]/95 px-3 py-2 text-[11px] text-[#faf0e6] shadow-xl"
        >
          <Film className="h-3.5 w-3.5 text-[#e7b9a7] mr-1" aria-hidden="true" />
          {STORY_CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              title={ch.label[lang]}
              aria-label={ch.label[lang]}
              onClick={() => jumpToChapter(ch.id)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? 'w-6 bg-[#e7b9a7]'
                  : 'w-2 bg-[#c58976]/40 hover:bg-[#e7b9a7]/75'
              }`}
            />
          ))}
          <span className="ml-1.5 text-[#fae0d4] font-medium">
            {STORY_CHAPTERS[activeIndex]?.label[lang]}
          </span>
        </div>
      </div>
    );
  },
);

export default StoryPlayerBar;
