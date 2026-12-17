import React from 'react';

export const HangingLantern: React.FC<{
  className?: string;
  size?: number;
}> = ({ className = '', size = 46 }) => (
  <svg
    width={size}
    height={size * 2.3}
    viewBox="0 0 64 148"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="roseLanternGrad" x1="0" y1="0" x2="64" y2="148" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fae0d4" />
        <stop offset="50%" stopColor="#c98b76" />
        <stop offset="100%" stopColor="#7a4233" />
      </linearGradient>
      <radialGradient id="roseLanternGlow" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stopColor="#fff3e8" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#eab7a2" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#c98b76" stopOpacity="0" />
      </radialGradient>
    </defs>
    <line x1="32" y1="0" x2="32" y2="38" stroke="url(#roseLanternGrad)" strokeWidth="1.6" strokeDasharray="3 2" />
    <circle cx="32" cy="41" r="4" stroke="url(#roseLanternGrad)" strokeWidth="1.6" fill="#140e0d" />
    <path d="M22 55 C22 45, 42 45, 42 55 Z" fill="url(#roseLanternGrad)" />
    <rect x="18" y="55" width="28" height="4" rx="2" fill="url(#roseLanternGrad)" />
    <circle cx="32" cy="79" r="24" fill="url(#roseLanternGlow)" />
    <path
      d="M20 59 L44 59 L48 80 L41 103 L23 103 L16 80 Z"
      fill="#1d1413"
      stroke="url(#roseLanternGrad)"
      strokeWidth="1.8"
    />
    <path
      d="M25 94 L25 74 C25 68, 32 63, 32 63 C32 63, 39 68, 39 74 L39 94 Z"
      fill="#ffe5d6"
      fillOpacity="0.92"
    />
    <line x1="32" y1="63" x2="32" y2="94" stroke="#7a4233" strokeWidth="1" strokeOpacity="0.55" />
    <path d="M23 103 L41 103 L32 117 Z" fill="url(#roseLanternGrad)" />
    <circle cx="32" cy="121" r="2.5" fill="url(#roseLanternGrad)" />
  </svg>
);

export const IslamicStarMedallion: React.FC<{
  className?: string;
  size?: number;
}> = ({ className = '', size = 90 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="roseStarGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fae0d4" />
        <stop offset="50%" stopColor="#c98b76" />
        <stop offset="100%" stopColor="#7a4233" />
      </linearGradient>
    </defs>
    <rect
      x="20"
      y="20"
      width="60"
      height="60"
      rx="3"
      stroke="url(#roseStarGrad)"
      strokeWidth="1.8"
      className="preloader-draw-path"
    />
    <rect
      x="20"
      y="20"
      width="60"
      height="60"
      rx="3"
      transform="rotate(45 50 50)"
      stroke="url(#roseStarGrad)"
      strokeWidth="1.8"
      className="preloader-draw-path"
    />
    <circle
      cx="50"
      cy="50"
      r="24"
      stroke="url(#roseStarGrad)"
      strokeWidth="1.2"
      strokeDasharray="4 3"
    />
    <circle cx="50" cy="50" r="13" stroke="url(#roseStarGrad)" strokeWidth="1.6" />
  </svg>
);

export const OrnamentalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#c58976]/80" />
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="6" y="6" width="12" height="12" stroke="#c58976" strokeWidth="1.3" />
      <rect
        x="6"
        y="6"
        width="12"
        height="12"
        transform="rotate(45 12 12)"
        stroke="#c58976"
        strokeWidth="1.3"
      />
      <circle cx="12" cy="12" r="2.2" fill="#c58976" />
    </svg>
    <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#c58976]/80" />
  </div>
);

export const FoliageCornerAccent: React.FC<{
  side: 'left' | 'right';
  className?: string;
}> = ({ side, className = '' }) => (
  <svg
    viewBox="0 0 180 140"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${side === 'right' ? '-scale-x-100' : ''} ${className}`}
  >
    <defs>
      <linearGradient id="roseLeafDark" x1="0" y1="0" x2="150" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2c2521" />
        <stop offset="100%" stopColor="#58473e" />
      </linearGradient>
      <linearGradient id="roseLeafMetal" x1="0" y1="0" x2="140" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#f5d5c6" />
        <stop offset="100%" stopColor="#b0705d" />
      </linearGradient>
    </defs>
    <path d="M5 10 C55 20, 100 40, 145 78" stroke="#9f5c49" strokeWidth="1.3" strokeOpacity="0.6" />
    <path d="M10 40 C48 56, 78 78, 95 112" stroke="#9f5c49" strokeWidth="1.1" strokeOpacity="0.5" />
    <path d="M22 14 C46 4, 64 16, 48 34 C34 32, 24 24, 22 14Z" fill="url(#roseLeafDark)" />
    <path d="M58 26 C86 18, 102 34, 82 50 C68 46, 60 36, 58 26Z" fill="url(#roseLeafDark)" />
    <path d="M14 48 C36 44, 48 62, 30 74 C18 68, 13 58, 14 48Z" fill="url(#roseLeafDark)" />
    <path d="M92 48 C118 44, 130 62, 112 74 C98 68, 92 58, 92 48Z" fill="url(#roseLeafDark)" />
    <path d="M40 34 C58 28, 68 42, 54 52 C44 48, 39 41, 40 34Z" fill="url(#roseLeafMetal)" fillOpacity="0.85" />
    <path d="M74 62 C92 58, 100 72, 84 82 C75 76, 72 69, 74 62Z" fill="url(#roseLeafMetal)" fillOpacity="0.8" />
    <circle cx="28" cy="30" r="9" fill="#fcf5ee" stroke="#c58976" strokeWidth="0.9" />
    <circle cx="28" cy="30" r="2.6" fill="#c58976" />
    <circle cx="64" cy="46" r="7" fill="#fcf5ee" stroke="#c58976" strokeWidth="0.8" />
    <circle cx="64" cy="46" r="2" fill="#c58976" />
  </svg>
);

export const FloralCandlesBase: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 420 92"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none w-full max-w-[360px] mx-auto ${className}`}
  >
    <defs>
      <radialGradient id="roseFlameGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff4eb" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#eab7a2" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#c58976" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="roseCandleWax" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fffaf5" />
        <stop offset="100%" stopColor="#e8cfc0" />
      </linearGradient>
    </defs>

    {[
      { x: 46, y: 40, h: 42 },
      { x: 70, y: 52, h: 30 },
      { x: 344, y: 48, h: 34 },
      { x: 368, y: 36, h: 46 },
    ].map((c, idx) => (
      <g key={idx}>
        <circle cx={c.x + 7} cy={c.y - 7} r="13" fill="url(#roseFlameGlow)" className="candle-flame" />
        <path
          d={`M${c.x + 7} ${c.y - 13} C${c.x + 11} ${c.y - 8}, ${c.x + 10} ${c.y - 3}, ${c.x + 7} ${c.y - 3} C${c.x + 4} ${c.y - 3}, ${c.x + 3} ${c.y - 8}, ${c.x + 7} ${c.y - 13}Z`}
          fill="#ffd9c4"
          className="candle-flame"
        />
        <rect x={c.x} y={c.y} width="14" height={c.h} rx="3" fill="url(#roseCandleWax)" stroke="#c58976" strokeWidth="0.7" />
      </g>
    ))}

    <path d="M90 80 C130 62, 175 64, 210 74 C245 64, 290 62, 330 80" stroke="#9f5c49" strokeWidth="1.2" strokeOpacity="0.55" />
    {[
      { x: 132, y: 70, r: 16 },
      { x: 174, y: 66, r: 13 },
      { x: 210, y: 64, r: 18 },
      { x: 246, y: 66, r: 13 },
      { x: 288, y: 70, r: 16 },
    ].map((f, idx) => (
      <g key={idx} transform={`translate(${f.x} ${f.y})`}>
        <ellipse cx={-f.r * 0.55} cy="2" rx={f.r * 0.6} ry={f.r * 0.36} fill="#fcf5ee" stroke="#c58976" strokeWidth="0.75" />
        <ellipse cx={f.r * 0.55} cy="2" rx={f.r * 0.6} ry={f.r * 0.36} fill="#fcf5ee" stroke="#c58976" strokeWidth="0.75" />
        <ellipse cx="0" cy={-f.r * 0.4} rx={f.r * 0.42} ry={f.r * 0.55} fill="#fffaf5" stroke="#c58976" strokeWidth="0.75" />
        <circle cx="0" cy="0" r={f.r * 0.22} fill="#c58976" />
      </g>
    ))}
  </svg>
);

export const CoupleGoldCrest: React.FC<{
  brideInitial: string;
  groomInitial: string;
  className?: string;
}> = ({ brideInitial, groomInitial, className = '' }) => (
  <div className={`inline-flex items-center justify-center ${className}`} aria-hidden="true">
    <svg width="104" height="88" viewBox="0 0 112 96" fill="none">
      <defs>
        <linearGradient id="roseCrestGrad" x1="0" y1="0" x2="112" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fae0d4" />
          <stop offset="50%" stopColor="#c58976" />
          <stop offset="100%" stopColor="#7a4233" />
        </linearGradient>
      </defs>
      <path
        d="M56 84 C56 84 14 58 14 31 C14 17 25 8 38 8 C46 8 53 12 56 18 C59 12 66 8 74 8 C87 8 98 17 98 31 C98 58 56 84 56 84Z"
        stroke="url(#roseCrestGrad)"
        strokeWidth="2.2"
        fill="#140e0d"
        fillOpacity="0.1"
      />
      <text
        x="56"
        y="49"
        textAnchor="middle"
        fill="url(#roseCrestGrad)"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="21"
        fontWeight="600"
      >
        {brideInitial} &amp; {groomInitial}
      </text>
    </svg>
  </div>
);

export const BismillahCalligraphy: React.FC<{
  tone?: 'dark' | 'light';
  className?: string;
}> = ({ tone = 'dark', className = '' }) => (
  <div className={`text-center ${className}`}>
    <p
      dir="rtl"
      lang="ar"
      className={`font-arabic text-2xl sm:text-3xl leading-relaxed ${
        tone === 'light' ? 'text-[#f6d5c5]' : 'text-[#7a3f30]'
      }`}
    >
      بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
    </p>
  </div>
);
