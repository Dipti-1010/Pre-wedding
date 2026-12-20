import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ALBUM_CONFIG } from '../data/albumConfig';
import type { PhotoRecord } from '../types/album';
import { ClipReveal, SplitHeadline } from './CinematicPrimitives';
import { handleImgFallback } from '../utils/imageOrientation';

interface StorySectionProps {
  photo?: PhotoRecord;
  secondaryPhoto?: PhotoRecord;
  totalPhotos: number;
  chapterCount: number;
  onInspect?: (photo: PhotoRecord) => void;
}

export const StorySection: React.FC<StorySectionProps> = ({
  photo,
  secondaryPhoto,
  totalPhotos,
  chapterCount,
  onInspect,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Opposite parallax speeds + gentle editorial tilt for depth
  const mainY = useTransform(scrollYProgress, [0, 1], ['4%', '-6%']);
  const mainScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.0, 1.04]);
  const insetY = useTransform(scrollYProgress, [0, 1], ['22%', '-18%']);
  const insetRotate = useTransform(scrollYProgress, [0, 1], [-2.2, 1.4]);
  const decorX = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#F7F3ED] py-28 text-[#252321] md:py-40"
      aria-labelledby="story-heading"
    >
      {/* Subtle Animated Decorative Curved Lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 700"
        fill="none"
        className="pointer-events-none absolute -top-10 left-0 h-full w-full opacity-45"
        preserveAspectRatio="none"
      >
        <path
          d="M-80 540 C 320 260, 680 680, 1520 180"
          stroke="#B69A72"
          strokeWidth="0.9"
          className="svg-curve-flow"
        />
        <path
          d="M-60 200 C 420 520, 960 60, 1520 440"
          stroke="#D8C1A0"
          strokeWidth="0.8"
          className="svg-curve-flow"
        />
      </svg>

      {/* Oversized Drifting Editorial Watermark */}
      <motion.div
        aria-hidden="true"
        style={{ x: decorX }}
        className="pointer-events-none absolute left-0 top-10 select-none whitespace-nowrap font-editorial text-[14vw] font-light uppercase leading-none tracking-[0.12em] text-[#EAE1D6]/65"
      >
        Our Story
      </motion.div>

      <div className="relative z-10 mx-auto max-w-[1340px] px-6 md:px-12">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Text Column */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8 }}
              className="flex items-center gap-4"
            >
              <span className="h-px w-10 bg-[#B69A72]" />
              <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#B69A72]">
                {ALBUM_CONFIG.storyEyebrow}
              </span>
            </motion.div>

            <SplitHeadline
              text={ALBUM_CONFIG.storyHeadline}
              as="h2"
              delay={0.08}
              className="mt-6 font-editorial text-4xl font-light leading-[1.12] text-[#171614] sm:text-5xl lg:text-[3.6rem]"
            />

            <div className="mt-8 space-y-5 text-[15px] leading-[1.88] text-[#252321]/78">
              {ALBUM_CONFIG.storyParagraphs.map((para, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.8, delay: 0.14 + idx * 0.1 }}
                >
                  {para}
                </motion.p>
              ))}
            </div>

            {/* Editorial Index Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: 0.28 }}
              className="mt-12 grid grid-cols-2 gap-8 border-t border-[#D8C1A0]/60 pt-8"
            >
              <div>
                <p className="font-editorial text-5xl font-light text-[#171614]">
                  {totalPhotos || 340}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.26em] text-[#B69A72]">
                  Curated Frames
                </p>
              </div>
              <div>
                <p className="font-editorial text-5xl font-light text-[#171614]">
                  {chapterCount || 8}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.26em] text-[#B69A72]">
                  Album Chapters
                </p>
              </div>
            </motion.div>
          </div>

          {/* Parallax Overlapping Photograph Composition */}
          <div className="relative lg:col-span-7">
            {photo ? (
              <div className="relative">
                <ClipReveal direction="up">
                  <motion.button
                    type="button"
                    style={{ y: mainY }}
                    onClick={() => onInspect?.(photo)}
                    data-cursor="View"
                    className="group block w-full overflow-hidden bg-[#EAE1D6] text-left shadow-[0_32px_70px_-34px_rgba(23,22,20,0.35)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#B69A72]"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden sm:aspect-[5/6]">
                      <motion.img
                        style={{ scale: mainScale }}
                        src={photo.optimizedPath}
                        alt={photo.alt}
                        loading="lazy"
                        onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
                        className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                  </motion.button>
                </ClipReveal>

                {secondaryPhoto && (
                  <motion.button
                    type="button"
                    style={{ y: insetY, rotate: insetRotate }}
                    onClick={() => onInspect?.(secondaryPhoto)}
                    data-cursor="View"
                    className="group mt-5 block w-full overflow-hidden border-[6px] border-[#F7F3ED] bg-[#EAE1D6] shadow-[0_24px_48px_-22px_rgba(23,22,20,0.42)] will-change-transform md:absolute md:-bottom-10 md:-left-6 md:mt-0 md:w-[42%] md:border-[8px]"
                    aria-label="Inspect inset story photograph"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={secondaryPhoto.thumbnailPath}
                        alt={secondaryPhoto.alt}
                        loading="eager"
                        onError={(e) => handleImgFallback(e, secondaryPhoto.optimizedPath)}
                        className="h-full w-full object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.05]"
                      />
                    </div>
                  </motion.button>
                )}

                <p className="mt-4 text-right text-[10px] uppercase tracking-[0.26em] text-[#B69A72] md:mt-14">
                  Plate {String(photo.displayOrder).padStart(3, '0')} — {photo.editingPreset}
                </p>
              </div>
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center bg-[#EAE1D6] px-8 text-center">
                <p className="font-editorial text-2xl italic text-[#252321]/60">
                  Run <code className="text-base">python scripts/process_photos.py</code> to load your 340 photographs.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
