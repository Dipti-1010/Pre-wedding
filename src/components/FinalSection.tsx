import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ALBUM_CONFIG } from '../data/albumConfig';
import type { PhotoRecord } from '../types/album';
import { SplitHeadline } from './CinematicPrimitives';
import { handleImgFallback } from '../utils/imageOrientation';

interface FinalSectionProps {
  photo?: PhotoRecord;
  onInspect?: (photo: PhotoRecord) => void;
}

export const FinalSection: React.FC<FinalSectionProps> = ({ photo, onInspect }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Dramatic slow zoom-out as the epilogue reveals the final photograph
  const scale = useTransform(scrollYProgress, [0, 0.65, 1], [1.18, 1.02, 1.0]);
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section
      id="epilogue"
      ref={sectionRef}
      className="relative flex min-h-[85svh] w-full items-center justify-center overflow-hidden bg-[#10100F] text-[#F7F3ED] md:min-h-screen"
      aria-labelledby="epilogue-heading"
    >
      {photo ? (
        <motion.button
          type="button"
          style={{ scale, y }}
          onClick={() => onInspect?.(photo)}
          data-cursor="View"
          className="absolute inset-0 h-full w-full cursor-pointer border-0 p-0 focus:outline-none will-change-transform"
          aria-label="Inspect closing photograph full screen"
        >
          <img
            src={photo.optimizedPath}
            alt={photo.alt}
            loading="lazy"
            onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
            className="h-full w-full object-cover object-center"
          />
        </motion.button>
      ) : (
        <div className="absolute inset-0 bg-[#10100F]" />
      )}

      {/* Atmospheric golden glow leak */}
      <div
        aria-hidden="true"
        className="glow-pulse-slow pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(216,193,160,0.18) 0%, rgba(16,16,15,0.45) 55%, rgba(16,16,15,0.85) 100%)',
        }}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#10100F]/75 via-[#10100F]/25 to-[#10100F]/88" />
      <div className="pointer-events-none absolute inset-5 border border-[#D8C1A0]/20 md:inset-8" />

      <div className="pointer-events-none relative z-10 mx-auto max-w-4xl px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9 }}
          className="text-[11px] font-medium uppercase tracking-[0.36em] text-[#D8C1A0]"
        >
          {ALBUM_CONFIG.finalEyebrow}
        </motion.p>

        <SplitHeadline
          text={ALBUM_CONFIG.finalHeadline}
          as="h2"
          delay={0.12}
          className="mt-5 font-editorial text-4xl font-light leading-[1.1] tracking-[0.02em] text-[#F7F3ED] sm:text-6xl md:text-7xl lg:text-[5.2rem]"
        />

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="mx-auto my-7 h-px w-20 bg-gradient-to-r from-transparent via-[#D8C1A0] to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.0, delay: 0.45 }}
          className="font-editorial text-xl font-light italic text-[#F7F3ED]/92 md:text-2xl"
        >
          {ALBUM_CONFIG.finalSubtitle}
        </motion.p>
      </div>
    </section>
  );
};
