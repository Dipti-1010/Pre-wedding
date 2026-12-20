import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  alpha: number;
  maxAlpha: number;
}

/**
 * Featherweight ambient champagne-gold dust particle overlay.
 * Renders on a single fixed GPU-composited canvas with zero pointer interference
 * and automatically pauses under prefers-reduced-motion.
 */
export const AtmosphericCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Lower particle count on mobile for guaranteed smooth 60fps scrolling
    const count = width < 768 ? 18 : 34;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.7 + Math.random() * 1.9,
      speedY: 0.12 + Math.random() * 0.28,
      driftX: 0.15 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.45,
      maxAlpha: 0.16 + Math.random() * 0.32,
    }));

    let time = 0;
    const tick = () => {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y -= p.speedY;
        p.x += Math.sin(time + p.phase) * p.driftX;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const twinkle = 0.55 + 0.45 * Math.sin(time * 1.6 + p.phase);
        const currentAlpha = p.maxAlpha * twinkle;

        // Soft golden halo for larger specks
        if (p.radius > 1.7) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4.2);
          grad.addColorStop(0, `rgba(216, 193, 160, ${currentAlpha * 0.85})`);
          grad.addColorStop(1, 'rgba(216, 193, 160, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(234, 215, 183, ${currentAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-75"
    />
  );
};
