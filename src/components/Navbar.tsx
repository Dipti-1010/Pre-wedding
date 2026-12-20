import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { ALBUM_CONFIG } from '../data/albumConfig';

interface NavbarProps {
  totalPhotos: number;
}

const NAV_LINKS = [
  { id: 'story', label: 'Story', href: '#story' },
  { id: 'featured', label: 'Highlights', href: '#featured' },
  { id: 'chapters', label: 'Chapters', href: '#chapters' },
  { id: 'gallery', label: 'Gallery', href: '#gallery' },
];

export const Navbar: React.FC<NavbarProps> = ({ totalPhotos }) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track active section with IntersectionObserver for smooth nav indicator
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
    );

    ['top', ...NAV_LINKS.map((l) => l.id), 'epilogue'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled
          ? 'border-b border-[#D8C1A0]/16 bg-[#10100F]/88 py-3.5 text-[#F7F3ED] backdrop-blur-md'
          : 'bg-gradient-to-b from-[#10100F]/70 via-[#10100F]/25 to-transparent py-6 text-[#F7F3ED]'
          }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 md:px-12">
          {/* Couple Wordmark */}
          <a
            href="#top"
            className="group flex items-baseline gap-3 tracking-[0.06em] transition-opacity hover:opacity-80"
          >
            <span className="font-editorial text-xl font-light md:text-4xl">
              {ALBUM_CONFIG.coupleNames}
            </span>
          </a>

          {/* Desktop Navigation with Active Underline */}
          <nav className="hidden items-center gap-9 md:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-[11px] font-medium uppercase tracking-[0.24em] transition-colors ${isActive ? 'text-[#D8C1A0]' : 'text-[#F7F3ED]/82 hover:text-[#F7F3ED]'
                    }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-[#D8C1A0]"
                    />
                  )}
                </a>
              );
            })}
            {totalPhotos > 0 && (
              <span className="border-l border-[#D8C1A0]/28 pl-6 text-[10px] uppercase tracking-[0.24em] text-[#D8C1A0]">
                {totalPhotos} Plates
              </span>
            )}
          </nav>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center md:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5 stroke-[1.4]" />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Obsidian Editorial Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[80] flex flex-col bg-[#10100F] text-[#F7F3ED] md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <div className="flex items-center justify-between border-b border-[#D8C1A0]/18 px-6 py-5">
              <span className="font-editorial text-xl font-light">{ALBUM_CONFIG.coupleNames}</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center text-[#F7F3ED]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5 stroke-[1.4]" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col items-center justify-center gap-8 px-6">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * idx, duration: 0.4 }}
                  className="font-editorial text-4xl font-light tracking-wide text-[#F7F3ED] transition-colors hover:text-[#D8C1A0]"
                >
                  {link.label}
                </motion.a>
              ))}
              <motion.a
                href="#epilogue"
                onClick={() => setMobileOpen(false)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.4 }}
                className="font-editorial text-4xl font-light tracking-wide text-[#F7F3ED] transition-colors hover:text-[#D8C1A0]"
              >
                Epilogue
              </motion.a>
            </nav>

            <div className="border-t border-[#D8C1A0]/18 px-6 py-6 text-center">
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#D8C1A0]">
                {ALBUM_CONFIG.heroEyebrow}
              </p>
              {totalPhotos > 0 && (
                <p className="mt-1 text-xs text-[#F7F3ED]/60">{totalPhotos} Curated Photographs</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
