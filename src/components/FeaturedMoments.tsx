import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ALBUM_CONFIG } from '../data/albumConfig';
import type { PhotoRecord } from '../types/album';
import { ClipReveal, SplitHeadline } from './CinematicPrimitives';
import { RedRoseBackdrop } from './RedRoseBackdrop';
import { getRotatedImgStyle, handleImgFallback, isPhotoQuarterTurned } from '../utils/imageOrientation';

interface FeaturedMomentsProps {
  photos: PhotoRecord[];
  onInspect: (photo: PhotoRecord) => void;
}

const CAPTIONS = [
  'Stillness by the water',
  'Framed in carved stone',
  'Symmetry and quiet light',
  'Moments beneath the arches',
  'A soft pause in the afternoon',
  'Chiaroscuro elegance',
  'Evening warmth begins',
  'Beneath a canopy of gold',
  'A toast to forever',
  'Horizon and quiet anticipation',
  'Unspoken promises',
  'Grace in every detail',
  'Lantern glow after dusk',
  'First light, timeless frame',
  'Standing before history',
  'Close to the heart',
];

export const FeaturedMoments: React.FC<FeaturedMomentsProps> = ({ photos, onInspect }) => {
  const reelContainerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: reelContainerRef,
    offset: ['start start', 'end end'],
  });

  // Vertical scroll smoothly drives horizontal cinema reel movement
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-62%']);
  const watermarkX = useTransform(scrollYProgress, [0, 1], ['4%', '-14%']);
  const progressScale = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  if (photos.length === 0) return null;

  const reelPhotos = photos.slice(0, 6);
  const editorialPhotos = photos.slice(6, 16);

  return (
    <section
      id="featured"
      className="relative bg-[#171614] text-[#F7F3ED]"
      aria-labelledby="featured-heading"
    >
      {/* Atmospheric Golden Ambient Glow */}
      <div
        aria-hidden="true"
        className="glow-pulse-slow pointer-events-none absolute right-[-8%] top-20 h-[44vw] w-[44vw] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(182,154,114,0.16) 0%, rgba(182,154,114,0.03) 48%, rgba(23,22,20,0) 72%)',
        }}
      />

      {/* Section Intro with Compact Animated Velvet Red Roses Title Banner */}
      <div className="mx-auto max-w-[1380px] px-6 pb-8 pt-14 md:px-12 md:pt-20">
        <div className="relative flex min-h-[150px] items-center justify-center overflow-hidden border border-[#D8C1A0]/28 bg-[#10100F] px-6 py-9 text-center shadow-[0_24px_56px_-28px_rgba(0,0,0,0.7)] sm:min-h-[170px] md:min-h-[190px] md:px-12 md:py-11">
          <RedRoseBackdrop />

          {/* Delicate antique-gold inner frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 border border-[#D8C1A0]/25 md:inset-3.5"
          />

          {/* Centered Editorial Title Overlay */}
          <div className="relative z-10 mx-auto max-w-2xl">
            <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8C1A0]">
              {ALBUM_CONFIG.featuredEyebrow}
            </p>
            <SplitHeadline
              text={ALBUM_CONFIG.featuredTitle}
              as="h2"
              className="mt-2 font-editorial text-3xl font-light text-[#F7F3ED] sm:text-4xl md:text-5xl"
            />
            <div className="mx-auto my-3 flex max-w-[120px] items-center justify-center gap-2.5">
              <span className="h-px flex-1 bg-[#D8C1A0]/55" />
              <span className="h-1.5 w-1.5 rotate-45 border border-[#D8C1A0]" />
              <span className="h-px flex-1 bg-[#D8C1A0]/55" />
            </div>
            <p className="mx-auto max-w-md text-[13px] leading-relaxed text-[#F7F3ED]/78">
              {ALBUM_CONFIG.featuredSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* SIGNATURE HORIZONTAL ROLLER-COASTER REEL (Desktop pinned vertical→horizontal scroll) */}
      <div ref={reelContainerRef} className="relative hidden lg:block lg:h-[290vh]">
        <div className="sticky top-0 flex h-screen w-full flex-col justify-center overflow-hidden pt-14">
          {/* Drifting oversized background title */}
          <motion.div
            aria-hidden="true"
            style={{ x: watermarkX }}
            className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap font-editorial text-[16vw] font-light uppercase leading-none tracking-[0.08em] text-[#F7F3ED]/[0.035]"
          >
            Cinema Reel
          </motion.div>

          {/* Subtle scroll hint bar */}
          <div className="relative z-10 mx-auto mb-6 flex w-full max-w-[1440px] items-center justify-between px-12">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#D8C1A0]">
              <span>Scroll to glide</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
            <div className="h-[1.5px] w-44 overflow-hidden bg-[#F7F3ED]/15">
              <motion.div
                style={{ scaleX: progressScale, transformOrigin: 'left' }}
                className="h-full w-full bg-[#D8C1A0]"
              />
            </div>
          </div>

          {/* Moving Horizontal Filmstrip */}
          <motion.div
            style={{ x }}
            className="relative z-10 flex items-center gap-12 pl-12 pr-24 will-change-transform"
          >
            {reelPhotos.map((photo, idx) => {
              const offsetClass =
                idx % 3 === 1 ? 'translate-y-6' : idx % 3 === 2 ? '-translate-y-5' : '';
              const widthClass =
                photo.orientation === 'landscape' ? 'w-[44vw]' : 'w-[28vw]';
              const ratioClass =
                photo.orientation === 'landscape' ? 'aspect-[3/2]' : 'aspect-[3/4]';

              return (
                <figure
                  key={photo.id}
                  className={`shrink-0 transition-transform duration-700 ${widthClass} ${offsetClass}`}
                >
                  <button
                    type="button"
                    onClick={() => onInspect(photo)}
                    data-cursor="View"
                    className="group relative block w-full overflow-hidden border border-[#D8C1A0]/15 bg-[#10100F] text-left shadow-[0_36px_80px_-28px_rgba(0,0,0,0.65)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C1A0]"
                  >
                    <div className={`${ratioClass} w-full overflow-hidden`}>
                      <img
                        src={photo.optimizedPath}
                        alt={photo.alt}
                        loading="lazy"
                        onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
                        className="h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.045]"
                      />
                    </div>
                  </button>
                  <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-b border-[#D8C1A0]/18 pb-2.5">
                    <span className="font-editorial text-xl italic text-[#F7F3ED]/90">
                      {CAPTIONS[idx % CAPTIONS.length]}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.26em] text-[#D8C1A0]">
                      0{idx + 1} / Plate {String(photo.displayOrder).padStart(3, '0')}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Mobile / Tablet Native Horizontal Swipe Strip */}
      <div className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-8 lg:hidden">
        {reelPhotos.map((photo, idx) => (
          <figure key={photo.id} className="w-[82vw] shrink-0 snap-center sm:w-[58vw]">
            <button
              type="button"
              onClick={() => onInspect(photo)}
              className="block w-full overflow-hidden border border-[#D8C1A0]/15 bg-[#10100F]"
            >
              <div className="aspect-[4/5] w-full overflow-hidden sm:aspect-[4/3]">
                <img
                  src={photo.optimizedPath}
                  alt={photo.alt}
                  loading="eager"
                  onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
                  className="h-full w-full object-cover"
                />
              </div>
            </button>
            <figcaption className="mt-3 flex items-baseline justify-between text-sm">
              <span className="font-editorial text-lg italic text-[#F7F3ED]/88">
                {CAPTIONS[idx % CAPTIONS.length]}
              </span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#D8C1A0]">
                0{idx + 1}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Preserved Remaining Featured Editorial Spreads */}
      {editorialPhotos.length > 0 && (
        <div className="mx-auto max-w-[1380px] px-6 pb-24 pt-12 md:px-12 md:pb-36 md:pt-16">
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-12 md:gap-y-20">
            {editorialPhotos.map((photo, idx) => {
              const globalIdx = idx + 6;
              const pattern = idx % 5;
              const isQuarterRotated = isPhotoQuarterTurned(photo.filename);
              const rotatedStyle = getRotatedImgStyle(photo);
              const effectiveOrientation = isQuarterRotated
                ? photo.orientation === 'landscape'
                  ? 'portrait'
                  : 'landscape'
                : photo.orientation;

              if (isQuarterRotated && pattern === 4) {
                return (
                  <div
                    key={photo.id}
                    className="relative md:col-span-12"
                  >
                    {/* Subtle warm ambient halo behind the centerpiece composition */}
                    <div
                      aria-hidden="true"
                      className="glow-pulse-slow pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full md:h-[580px] md:w-[580px]"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(216,193,160,0.16) 0%, rgba(182,154,114,0.06) 45%, rgba(23,22,20,0) 72%)',
                      }}
                    />

                    <div className="relative grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
                      {/* LEFT FLANKING WING: Animated celestial arc + editorial quote */}
                      <motion.div
                        initial={{ opacity: 0, x: -28 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                        className="hidden flex-col items-end justify-center text-right md:col-span-3 md:flex"
                      >
                        {/* Slow rotating delicate sunburst SVG ornament */}
                        <motion.svg
                          aria-hidden="true"
                          viewBox="0 0 160 160"
                          fill="none"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                          className="mb-8 h-28 w-28 text-[#D8C1A0]/45 lg:h-36 lg:w-36"
                        >
                          <circle cx="80" cy="80" r="64" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 7" />
                          <circle cx="80" cy="80" r="46" stroke="currentColor" strokeWidth="0.5" />
                          <path d="M80 6 L80 28 M80 132 L80 154 M6 80 L28 80 M132 80 L154 80" stroke="currentColor" strokeWidth="0.7" />
                          <path d="M27 27 L42 42 M118 118 L133 133 M133 27 L118 42 M42 118 L27 133" stroke="currentColor" strokeWidth="0.45" />
                          <circle cx="80" cy="80" r="3" fill="currentColor" />
                        </motion.svg>

                        <motion.span
                          initial={{ scaleY: 0 }}
                          whileInView={{ scaleY: 1 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.9, delay: 0.2 }}
                          style={{ transformOrigin: 'top' }}
                          className="mb-6 block h-16 w-px bg-gradient-to-b from-[#D8C1A0]/70 to-transparent"
                        />

                        <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8C1A0]">
                          Golden Hour Finale
                        </p>

                        <SplitHeadline
                          text="Under a canopy of warm golden light"
                          as="h3"
                          delay={0.18}
                          className="mt-4 font-editorial text-3xl font-light italic leading-[1.2] text-[#F7F3ED]/92 lg:text-4xl"
                        />

                        <motion.p
                          animate={{ x: [0, -6, 0] }}
                          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                          className="mt-6 select-none font-editorial text-5xl font-light tracking-[0.06em] text-[#D8C1A0]/18 lg:text-6xl"
                        >
                          Forever
                        </motion.p>
                      </motion.div>

                      {/* CENTERPIECE PORTRAIT (_KUN9943.JPG rotated -90deg) */}
                      <figure className="relative mx-auto w-full max-w-[460px] md:col-span-6 md:max-w-none">
                        {/* Fine outer corner brackets */}
                        <span aria-hidden="true" className="pointer-events-none absolute -left-2.5 -top-2.5 h-6 w-6 border-l border-t border-[#D8C1A0]/55" />
                        <span aria-hidden="true" className="pointer-events-none absolute -right-2.5 -top-2.5 h-6 w-6 border-r border-t border-[#D8C1A0]/55" />
                        <span aria-hidden="true" className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-6 w-6 border-b border-l border-[#D8C1A0]/55" />
                        <span aria-hidden="true" className="pointer-events-none absolute -bottom-2.5 -right-2.5 h-6 w-6 border-b border-r border-[#D8C1A0]/55" />

                        <ClipReveal direction="center">
                          <button
                            type="button"
                            onClick={() => onInspect(photo)}
                            data-cursor="View"
                            className="group block w-full overflow-hidden border border-[#F7F3ED]/8 bg-[#10100F] text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C1A0]"
                          >
                            <div className="aspect-[2/3] relative w-full overflow-hidden">
                              <img
                                src={photo.optimizedPath}
                                alt={photo.alt}
                                loading="lazy"
                                onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
                                style={rotatedStyle}
                                className="h-full w-full object-contain transition-transform duration-[1100ms] ease-out"
                              />
                            </div>
                          </button>
                        </ClipReveal>

                        <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-b border-[#D8C1A0]/20 pb-2.5">
                          <span className="font-editorial text-lg italic text-[#F7F3ED]/88">
                            {CAPTIONS[globalIdx % CAPTIONS.length]}
                          </span>
                          <span className="shrink-0 text-[10px] uppercase tracking-[0.24em] text-[#D8C1A0]">
                            No. {String(photo.displayOrder).padStart(3, '0')}
                          </span>
                        </figcaption>
                      </figure>

                      {/* RIGHT FLANKING WING: Counter-rotating monogram emblem + romantic note */}
                      <motion.div
                        initial={{ opacity: 0, x: 28 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 1.0, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        className="hidden flex-col items-start justify-center text-left md:col-span-3 md:flex"
                      >
                        <motion.p
                          animate={{ x: [0, 6, 0] }}
                          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                          className="mb-5 select-none font-editorial text-5xl font-light tracking-[0.06em] text-[#D8C1A0]/18 lg:text-6xl"
                        >
                          Timeless
                        </motion.p>

                        <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8C1A0]">
                          Plate {String(photo.displayOrder).padStart(3, '0')}
                        </p>

                        <p className="mt-4 font-editorial text-2xl font-light italic leading-[1.3] text-[#F7F3ED]/88 lg:text-3xl">
                          “Two hearts glowing quietly as night unfolds.”
                        </p>

                        <motion.span
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.85, delay: 0.25 }}
                          style={{ transformOrigin: 'left' }}
                          className="my-6 block h-px w-20 bg-[#D8C1A0]/60"
                        />

                        {/* Counter-rotating monogram ring */}
                        <div className="relative flex h-28 w-28 items-center justify-center lg:h-32 lg:w-32">
                          <motion.svg
                            aria-hidden="true"
                            viewBox="0 0 120 120"
                            fill="none"
                            animate={{ rotate: -360 }}
                            transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
                            className="absolute inset-0 h-full w-full text-[#D8C1A0]/50"
                          >
                            <circle cx="60" cy="60" r="54" stroke="currentColor" strokeWidth="0.6" strokeDasharray="4 6" />
                            <circle cx="60" cy="60" r="44" stroke="currentColor" strokeWidth="0.45" />
                            <circle cx="60" cy="6" r="2.2" fill="currentColor" />
                            <circle cx="60" cy="114" r="2.2" fill="currentColor" />
                          </motion.svg>
                          <span className="font-editorial text-base tracking-[0.2em] text-[#D8C1A0]">
                            {ALBUM_CONFIG.monogram}
                          </span>
                        </div>

                        <p className="mt-5 text-[10px] uppercase tracking-[0.26em] text-[#F7F3ED]/52">
                          {photo.editingPreset}
                        </p>
                      </motion.div>
                    </div>
                  </div>
                );
              }

              const spanClass =
                pattern === 0
                  ? 'md:col-span-8'
                  : pattern === 1
                    ? 'md:col-span-4 md:mt-16'
                    : pattern === 2
                      ? 'md:col-span-4'
                      : pattern === 3
                        ? 'md:col-span-8'
                        : 'md:col-span-12';

              const ratioClass = isQuarterRotated
                ? 'aspect-[2/3]'
                : pattern === 4
                  ? 'aspect-[16/9]'
                  : pattern === 0 || pattern === 3
                    ? 'aspect-[3/2]'
                    : effectiveOrientation === 'landscape'
                      ? 'aspect-[4/3]'
                      : 'aspect-[3/4]';

              return (
                <figure key={photo.id} className={spanClass}>
                  <ClipReveal direction={pattern % 2 === 0 ? 'up' : 'center'}>
                    <button
                      type="button"
                      onClick={() => onInspect(photo)}
                      data-cursor="View"
                      className="group block w-full overflow-hidden border border-[#F7F3ED]/8 bg-[#10100F] text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C1A0]"
                    >
                      <div className={`${ratioClass} relative w-full overflow-hidden`}>
                        <img
                          src={photo.optimizedPath}
                          alt={photo.alt}
                          loading="lazy"
                          onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
                          style={rotatedStyle}
                          className={`h-full w-full ${
                            isQuarterRotated ? 'object-contain' : 'object-cover'
                          } transition-transform duration-[1100ms] ease-out ${
                            rotatedStyle ? '' : 'group-hover:scale-[1.04]'
                          }`}
                        />
                      </div>
                    </button>
                  </ClipReveal>
                  <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 border-b border-[#D8C1A0]/18 pb-2.5">
                    <span className="font-editorial text-lg italic text-[#F7F3ED]/86">
                      {CAPTIONS[globalIdx % CAPTIONS.length]}
                    </span>
                    <span className="shrink-0 text-[10px] uppercase tracking-[0.24em] text-[#D8C1A0]">
                      No. {String(photo.displayOrder).padStart(3, '0')}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
