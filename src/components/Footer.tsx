import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, BookOpen } from 'lucide-react';
import { ALBUM_CONFIG } from '../data/albumConfig';
import backgroundFlower from '../../background_flower.png';

interface FooterProps {
  onOpenPrintedAlbum?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrintedAlbum }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      className="relative flex min-h-[480px] items-center justify-center overflow-hidden border-t border-[#D8C1A0]/16 bg-[#10100F] py-20 text-center text-[#F7F3ED] md:min-h-[560px] md:py-24"
    >
      {/* Floral Footer Background Image — cover on mobile, exact fit on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#10100F] bg-cover bg-center bg-no-repeat opacity-90 sm:bg-[length:100%_100%]"
        style={{
          backgroundImage: `url(${backgroundFlower})`,
        }}
      />
      {/* Subtle dark center veil for crisp typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#10100F]/35 via-[#10100F]/20 to-[#10100F]/45"
      />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6">
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="group relative flex h-24 w-24 items-center justify-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C1A0]"
        >
          {/* Soft warm ambient halo */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full opacity-55 transition-opacity duration-500 group-hover:opacity-90"
            style={{
              background:
                'radial-gradient(circle, rgba(216,193,160,0.22) 0%, rgba(182,154,114,0.06) 52%, rgba(16,16,15,0) 74%)',
            }}
          />

          {/* Slow-rotating outer filigree ring */}
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            fill="none"
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute inset-0 h-full w-full text-[#D8C1A0]/55 transition-colors duration-500 group-hover:text-[#D8C1A0]"
          >
            <circle
              cx="60"
              cy="60"
              r="56"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeDasharray="3 6"
            />
            <circle cx="60" cy="4" r="2" fill="currentColor" />
            <circle cx="60" cy="116" r="2" fill="currentColor" />
          </motion.svg>

          {/* Inner embossed medallion */}
          <span className="relative flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border border-[#D8C1A0]/55 bg-[#171614]/85 font-editorial text-lg font-light tracking-[0.18em] text-[#F7F3ED] shadow-[inset_0_0_18px_rgba(216,193,160,0.12)] transition-all duration-500 group-hover:scale-105 group-hover:border-[#D8C1A0] group-hover:text-[#D8C1A0]">
            {ALBUM_CONFIG.monogram}
          </span>
        </button>

        <p className="mt-7 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8C1A0]">
          {ALBUM_CONFIG.footerTagline}
        </p>

        <h3 className="mt-4 font-editorial text-4xl font-light tracking-[0.04em] text-[#F7F3ED] md:text-5xl">
          {ALBUM_CONFIG.coupleNames}
        </h3>

        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-[#F7F3ED]/62">
          {ALBUM_CONFIG.footerClosing}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2.5 border border-[#D8C1A0]/45 px-7 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#F7F3ED] transition-all duration-300 hover:border-[#D8C1A0] hover:bg-[#D8C1A0] hover:text-[#10100F]"
          >
            <ArrowUp className="h-3.5 w-3.5 stroke-[1.6]" />
            <span>Back to Top</span>
          </button>

          <button
            type="button"
            onClick={onOpenPrintedAlbum}
            className="inline-flex items-center gap-2.5 border border-[#D8C1A0] bg-[#D8C1A0] px-7 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#10100F] transition-all duration-300 hover:bg-transparent hover:text-[#D8C1A0]"
          >
            <BookOpen className="h-3.5 w-3.5 stroke-[1.6]" />
            <span>Printed Album · 20 Pages</span>
          </button>
        </div>

        <div className="mt-12 h-px w-14 bg-[#D8C1A0]/25" />

        <p className="mt-6 text-[10px] uppercase tracking-[0.24em] text-[#F7F3ED]/45">
          © {ALBUM_CONFIG.year} {ALBUM_CONFIG.coupleNames}. All photographs preserved.
        </p>
      </div>
    </footer>
  );
};
