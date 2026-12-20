import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ALBUM_CONFIG } from '../data/albumConfig';
import type { ChapterRecord } from '../types/album';
import { ClipReveal, SplitHeadline } from './CinematicPrimitives';
import { handleImgFallback } from '../utils/imageOrientation';

interface AlbumChaptersProps {
  chapters: ChapterRecord[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
}

export const AlbumChapters: React.FC<AlbumChaptersProps> = ({
  chapters,
  activeChapterId,
  onSelectChapter,
}) => {
  if (chapters.length === 0) return null;

  const handleSelect = (id: string) => {
    onSelectChapter(id);
    const el = document.getElementById('gallery');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="chapters"
      className="relative overflow-hidden bg-[#10100F] pb-28 pt-36 text-[#F7F3ED] md:pb-40 md:pt-44"
      aria-labelledby="chapters-heading"
    >
      {/* Subtle animated curved gold line */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 600"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-22"
        preserveAspectRatio="none"
      >
        <path
          d="M-40 120 C 360 380, 920 20, 1480 340"
          stroke="#D8C1A0"
          strokeWidth="0.7"
          className="svg-curve-flow"
        />
      </svg>

      {/* Continuous Seamless Scrolling Marquee Title: "Eight Chapters" */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 overflow-hidden select-none"
      >
        <div className="marquee-track items-center gap-14 whitespace-nowrap font-editorial text-[14vw] font-light uppercase leading-none tracking-[0.14em] text-[#F7F3ED]/[0.055] md:text-[10vw]">
          {Array.from({ length: 6 }).map((_, idx) => (
            <span key={idx} className="inline-flex items-center gap-14">
              <span>{ALBUM_CONFIG.chaptersEyebrow}</span>
              <span className="h-3 w-3 rotate-45 border border-[#D8C1A0]/45" />
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 md:px-12">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#D8C1A0]/18 pb-10 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D8C1A0]">
              {ALBUM_CONFIG.chaptersEyebrow}
            </p>
            <SplitHeadline
              text={ALBUM_CONFIG.chaptersTitle}
              as="h2"
              className="mt-3 font-editorial text-4xl font-light text-[#F7F3ED] sm:text-5xl md:text-6xl"
            />
          </div>
          <p className="max-w-md text-[14px] leading-relaxed text-[#F7F3ED]/68">
            {ALBUM_CONFIG.chaptersSubtitle}
          </p>
        </div>

        {/* Chapter Grid with Oversized Editorial Numbers */}
        <div className="mt-20 grid grid-cols-1 gap-x-8 gap-y-24 sm:grid-cols-2 md:mt-24 lg:grid-cols-4 lg:gap-y-28">
          {chapters.map((chapter, idx) => {
            const isActive = activeChapterId === chapter.id;
            const staggerClass = idx % 2 === 1 ? 'lg:mt-10' : '';

            return (
              <motion.article
                key={chapter.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.8, delay: (idx % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className={`relative ${staggerClass}`}
              >
                {/* Clearly visible editorial chapter index */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-11 right-1 z-20 select-none font-editorial text-7xl font-normal leading-none tracking-[0.04em] text-[#D8C1A0]/85 drop-shadow-[0_2px_10px_rgba(16,16,15,0.85)]"
                >
                  {String(chapter.order).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  onClick={() => handleSelect(chapter.id)}
                  data-cursor="Open"
                  className="group relative z-10 block w-full text-left focus:outline-none"
                >
                  <ClipReveal direction="up" delay={(idx % 4) * 0.05}>
                    <div
                      className={`relative aspect-[3/4] w-full overflow-hidden border bg-[#171614] transition-all duration-500 ${
                        isActive
                          ? 'border-[#D8C1A0] shadow-[0_0_0_1px_rgba(216,193,160,0.45)]'
                          : 'border-[#F7F3ED]/10 group-hover:border-[#D8C1A0]/60'
                      }`}
                    >
                      <img
                        src={chapter.coverOptimized}
                        alt={chapter.coverAlt}
                        loading="eager"
                        onError={(e) => handleImgFallback(e, chapter.coverThumbnail)}
                        className="h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10100F]/80 via-[#10100F]/15 to-transparent opacity-75 transition-opacity duration-500 group-hover:opacity-90" />

                      <span className="absolute left-4 top-4 text-[10px] font-medium uppercase tracking-[0.28em] text-[#D8C1A0]">
                        Chapter {String(chapter.order).padStart(2, '0')}
                      </span>

                      <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center border border-[#D8C1A0]/50 bg-[#10100F]/45 text-[#F7F3ED] backdrop-blur-sm transition-all duration-300 group-hover:border-[#D8C1A0] group-hover:bg-[#D8C1A0] group-hover:text-[#10100F]">
                        <ArrowUpRight className="h-4 w-4 stroke-[1.6]" />
                      </span>
                    </div>
                  </ClipReveal>

                  <div className="mt-5 flex items-baseline justify-between gap-3">
                    <h3 className="font-editorial text-2xl font-normal text-[#F7F3ED] transition-colors group-hover:text-[#D8C1A0]">
                      {chapter.title}
                    </h3>
                    <span className="shrink-0 text-[10px] uppercase tracking-[0.22em] text-[#D8C1A0]">
                      {chapter.count} Photos
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#F7F3ED]/62">
                    {chapter.subtitle}
                  </p>
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
