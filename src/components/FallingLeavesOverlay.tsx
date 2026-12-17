import React, { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';

const LEAF_CONFIGS = [
  { left: '8%', size: 18, delay: 0.2, duration: 4.4, drift: 26, color: '#c58976' },
  { left: '16%', size: 14, delay: 0.7, duration: 4.8, drift: -22, color: '#e6beae' },
  { left: '24%', size: 20, delay: 0.4, duration: 4.1, drift: 30, color: '#8f5949' },
  { left: '32%', size: 15, delay: 1.1, duration: 5.0, drift: -18, color: '#d89f8a' },
  { left: '41%', size: 19, delay: 0.5, duration: 4.3, drift: 24, color: '#5c4b3b' },
  { left: '49%', size: 16, delay: 1.4, duration: 4.7, drift: -28, color: '#e6beae' },
  { left: '57%', size: 21, delay: 0.3, duration: 4.2, drift: 20, color: '#c58976' },
  { left: '66%', size: 14, delay: 0.9, duration: 4.9, drift: -24, color: '#8f5949' },
  { left: '74%', size: 18, delay: 0.6, duration: 4.5, drift: 28, color: '#d89f8a' },
  { left: '83%', size: 16, delay: 1.2, duration: 4.6, drift: -20, color: '#5c4b3b' },
  { left: '91%', size: 15, delay: 0.8, duration: 5.1, drift: -26, color: '#c58976' },
  { left: '20%', size: 15, delay: 2.0, duration: 5.4, drift: 22, color: '#f3d8cc' },
  { left: '37%', size: 18, delay: 2.4, duration: 5.2, drift: -24, color: '#c58976' },
  { left: '53%', size: 14, delay: 2.1, duration: 5.6, drift: 18, color: '#8f5949' },
  { left: '70%', size: 17, delay: 2.6, duration: 5.1, drift: -20, color: '#e6beae' },
  { left: '86%', size: 15, delay: 2.8, duration: 5.5, drift: -18, color: '#c58976' },
];

/**
 * Video-like GSAP falling leaves & rose-gold petals cascading from top over the couple.
 */
export const FallingLeavesOverlay: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const leaves = gsap.utils.toArray<HTMLElement>('.falling-leaf');
      leaves.forEach((leaf, idx) => {
        const cfg = LEAF_CONFIGS[idx];
        const isAmbientLoop = idx % 3 === 0;

        gsap.fromTo(
          leaf,
          {
            y: -36,
            x: 0,
            rotation: idx % 2 === 0 ? -25 : 25,
            opacity: 0,
          },
          {
            y: 410,
            x: cfg.drift,
            rotation: idx % 2 === 0 ? 150 : -140,
            opacity: 0.9,
            duration: cfg.duration,
            delay: cfg.delay,
            ease: 'sine.inOut',
            repeat: isAmbientLoop ? -1 : 0,
            repeatDelay: isAmbientLoop ? 2.2 : 0,
            force3D: true,
            keyframes: [
              { opacity: 0.92, duration: cfg.duration * 0.2 },
              { opacity: 0.92, duration: cfg.duration * 0.6 },
              { opacity: 0, duration: cfg.duration * 0.2 },
            ],
          },
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
    >
      {LEAF_CONFIGS.map((cfg, idx) => (
        <svg
          key={idx}
          width={cfg.size}
          height={cfg.size}
          viewBox="0 0 24 24"
          fill="none"
          style={{ left: cfg.left, top: 0 }}
          className="falling-leaf absolute will-change-transform"
        >
          <path
            d="M12 2 C17 6, 20 12, 12 22 C4 12, 7 6, 12 2Z"
            fill={cfg.color}
            fillOpacity="0.88"
          />
          <path d="M12 4 L12 20" stroke="#fff7f2" strokeWidth="0.8" strokeOpacity="0.55" />
        </svg>
      ))}
    </div>
  );
});
