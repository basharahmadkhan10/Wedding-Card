import React, { memo, useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

/**
 * Lightweight 60fps canvas rendering soft drifting golden dust motes.
 * Pauses automatically when tab is hidden and adapts density on low-end/save-data devices.
 */
export const AmbientParticlesCanvas: React.FC = memo(() => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isTabVisible = !document.hidden;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const isLowPower = Boolean(nav.connection?.saveData) || (navigator.hardwareConcurrency ?? 8) <= 4;
    const count = isLowPower ? 12 : width < 640 ? 18 : 28;

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.2,
      vy: -(0.18 + Math.random() * 0.32),
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.14 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (time: number) => {
      if (!isTabVisible) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(time * 0.001 + p.phase) * 0.12;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const pulse = 0.65 + 0.35 * Math.sin(time * 0.0022 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 189, 169, ${(p.alpha * pulse).toFixed(3)})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        animId = window.requestAnimationFrame(render);
      } else {
        window.cancelAnimationFrame(animId);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    if (isTabVisible) {
      animId = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55]"
    />
  );
});
