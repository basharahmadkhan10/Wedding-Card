import React, { memo } from 'react';
import { Languages } from 'lucide-react';
import type { Language } from '../data/weddingData';

interface LanguageToggleProps {
  lang: Language;
  onChange: (lang: Language) => void;
  className?: string;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = memo(({
  lang,
  onChange,
  className = '',
}) => {
  return (
    <div
      role="group"
      aria-label="Language selection"
      className={`inline-flex items-center gap-1 rounded-full border border-[#c58976]/70 bg-[#1d1413]/95 p-1 text-xs shadow-lg ${className}`}
    >
      <span className="pl-2 pr-1 text-[#e7b9a7]" aria-hidden="true">
        <Languages className="h-3.5 w-3.5" />
      </span>
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={lang === 'en'}
        className={`rounded-full px-3 py-1 font-semibold tracking-wide transition-colors cursor-pointer ${
          lang === 'en' ? 'bg-[#e7b9a7] text-[#1d1413]' : 'text-[#faf0e6] hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange('ur')}
        aria-pressed={lang === 'ur'}
        className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
          lang === 'ur' ? 'bg-[#e7b9a7] text-[#1d1413]' : 'text-[#faf0e6] hover:text-white'
        }`}
      >
        اردو
      </button>
    </div>
  );
});
