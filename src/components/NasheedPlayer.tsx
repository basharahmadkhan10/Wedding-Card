import React, { memo } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { UI_COPY, type Language } from '../data/weddingData';

interface NasheedPlayerProps {
  isPlaying: boolean;
  isFallbackAmbient: boolean;
  lang: Language;
  onToggle: () => void;
}

export const NasheedPlayer: React.FC<NasheedPlayerProps> = memo(({
  isPlaying,
  isFallbackAmbient,
  lang,
  onToggle,
}) => {
  const label = isPlaying
    ? isFallbackAmbient
      ? UI_COPY.audio.ambient[lang]
      : UI_COPY.audio.playing[lang]
    : UI_COPY.audio.paused[lang];

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isPlaying}
        aria-label={label}
        className="flex items-center gap-2.5 rounded-full border border-[#c58976]/75 bg-[#1d1413]/95 px-3.5 py-2.5 text-xs font-semibold text-[#faf0e6] shadow-xl hover:border-[#fae0d4] transition-colors cursor-pointer"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c58976]/25 text-[#fae0d4]">
          {isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </span>

        <span className={`hidden sm:inline ${lang === 'ur' ? 'urdu-text text-xs' : 'tracking-wide'}`}>
          {label}
        </span>

        <span className="flex items-end gap-[2px] h-3.5" aria-hidden="true">
          {[0, 1, 2].map((bar) => (
            <span
              key={bar}
              className={`w-[2.5px] rounded-full bg-[#e7b9a7] transition-all duration-300 ${
                isPlaying ? 'opacity-100' : 'opacity-35'
              }`}
              style={{
                height: isPlaying ? `${bar === 1 ? 14 : bar === 2 ? 10 : 8}px` : '4px',
              }}
            />
          ))}
        </span>
      </button>
    </div>
  );
});
