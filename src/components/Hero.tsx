import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ALBUM_CONFIG } from '../data/albumConfig';
import type { PhotoRecord } from '../types/album';
import { SplitHeadline } from './CinematicPrimitives';
import { handleImgFallback } from '../utils/imageOrientation';

interface HeroProps {
  photo?: PhotoRecord;
  onInspect?: (photo: PhotoRecord) => void;
}

export const Hero: React.FC<HeroProps> = ({ photo, onInspect }) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-linked parallax depth & gentle zoom-out as viewer leaves the opening scene
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.0, 1.14]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-24%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const frameOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.1]);

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative flex min-h-[100svh] w-full items-end justify-center overflow-hidden bg-[#10100F] text-[#F7F3ED]"
      aria-label="Cinematic pre-wedding hero"
    >
      {/* Background Hero Photograph with Scroll Parallax & Zoom */}
      {photo ? (
        <motion.button
          type="button"
          style={{ y: imageY, scale: imageScale }}
          onClick={() => onInspect?.(photo)}
          data-cursor="View"
          className="absolute inset-0 h-full w-full cursor-pointer border-0 p-0 focus:outline-none will-change-transform"
          aria-label="View hero photograph full screen"
        >
          <img
            src={photo.optimizedPath}
            alt={photo.alt}
            fetchPriority="high"
            decoding="async"
            onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
            className="hero-ken-burns h-full w-full object-cover object-[50%_58%]"
          />
        </motion.button>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#2A2621] via-[#1B1916] to-[#10100F]" />
      )}

      {/* Drifting Warm Golden Light Beam & Subtle Light Leak */}
      <div
        aria-hidden="true"
        className="light-beam-drift pointer-events-none absolute -top-1/4 left-[-10%] h-[150%] w-[55%]"
        style={{
          background:
            'linear-gradient(90deg, rgba(216,193,160,0) 0%, rgba(216,193,160,0.16) 45%, rgba(247,243,237,0.08) 55%, rgba(216,193,160,0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="glow-pulse-slow pointer-events-none absolute bottom-[-15%] right-[-10%] h-[58vw] w-[58vw] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(182,154,114,0.26) 0%, rgba(182,154,114,0.08) 42%, rgba(16,16,15,0) 70%)',
        }}
      />

      {/* Sophisticated Dark Cinematic Gradient Veil */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#10100F]/55 via-[#10100F]/18 to-[#10100F]/82" />

      {/* Cinema Frame Corner Marks */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: frameOpacity }}
        className="pointer-events-none absolute inset-5 md:inset-8"
      >
        <div className="absolute inset-0 border border-[#F7F3ED]/14" />
        <span className="absolute -left-px -top-px h-6 w-6 border-l border-t border-[#D8C1A0]/80" />
        <span className="absolute -right-px -top-px h-6 w-6 border-r border-t border-[#D8C1A0]/80" />
        <span className="absolute -bottom-px -left-px h-6 w-6 border-b border-l border-[#D8C1A0]/80" />
        <span className="absolute -bottom-px -right-px h-6 w-6 border-b border-r border-[#D8C1A0]/80" />
      </motion.div>

      {/* Typography Overlay */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="pointer-events-none relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-20 pt-32 text-center md:pb-24"
      >
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.46em', y: 10 }}
          animate={{ opacity: 1, letterSpacing: '0.34em', y: 0 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          className="text-xs font-semibold uppercase text-[#171614] sm:text-sm"
        >
          {ALBUM_CONFIG.heroEyebrow}
        </motion.p>

        <SplitHeadline
          text={ALBUM_CONFIG.coupleNames}
          as="h1"
          immediate
          delay={0.18}
          className="mt-5 font-editorial text-5xl font-light tracking-[0.04em] text-[#F7F3ED] sm:text-7xl md:text-8xl lg:text-[6.2rem] lg:leading-[1.03]"
        />

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.0, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="my-6 h-px w-20 bg-gradient-to-r from-transparent via-[#D8C1A0] to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="font-editorial text-xl font-light italic tracking-[0.06em] text-[#F7F3ED]/92 md:text-2xl lg:text-[1.75rem]"
        >
          {ALBUM_CONFIG.heroSubtitle}
        </motion.p>

        {/* Scroll Indicator */}
        <motion.a
          href="#story"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.95 }}
          className="pointer-events-auto mt-14 flex flex-col items-center gap-3 text-[10px] uppercase tracking-[0.34em] text-[#F7F3ED]/80 transition-colors hover:text-[#D8C1A0]"
          aria-label="Scroll to Our Story"
        >
          <span>Begin the Film</span>
          <span className="relative h-14 w-px overflow-hidden bg-[#F7F3ED]/22">
            <span className="scroll-line-anim absolute inset-x-0 top-0 h-full w-full bg-[#D8C1A0]" />
          </span>
        </motion.a>
      </motion.div>
    </section>
  );
};
