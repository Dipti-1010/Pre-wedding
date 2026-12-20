import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Info, Maximize2, Minimize2, X } from 'lucide-react';
import { getChapterById } from '../data/chapters';
import { getPhotoRotationDeg, handleImgFallback } from '../utils/imageOrientation';
import type { PhotoRecord } from '../types/album';

interface PhotoLightboxProps {
  photo: PhotoRecord | null;
  currentIndex: number | null;
  totalCount: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photo,
  currentIndex,
  totalCount,
  onClose,
  onNext,
  onPrev,
}) => {
  const [zoomed, setZoomed] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setZoomed(false);
  }, [photo?.id]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 55) {
      if (delta < 0) onNext();
      else onPrev();
    }
    touchStartX.current = null;
  };

  const chapter = photo ? getChapterById(photo.chapterId) : undefined;

  return (
    <AnimatePresence>
      {photo && currentIndex !== null && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-[90] flex flex-col bg-[#10100F]/98 text-[#F7F3ED] backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen photograph viewer"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-[#D8C1A0]/12 px-5 py-4 md:px-8">
            <div className="flex items-center gap-4">
              <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#D8C1A0]">
                {String(currentIndex + 1).padStart(3, '0')} / {String(totalCount).padStart(3, '0')}
              </span>
              {chapter && (
                <span className="hidden border-l border-[#D8C1A0]/25 pl-4 font-editorial text-lg italic text-[#F7F3ED]/82 sm:inline">
                  {chapter.title}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex h-10 w-10 items-center justify-center text-[#F7F3ED]/80 transition-colors hover:text-[#D8C1A0]"
                aria-label={zoomed ? 'Fit image to screen' : 'Zoom in'}
              >
                {zoomed ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowInfo((s) => !s)}
                className={`inline-flex h-10 w-10 items-center justify-center transition-colors ${
                  showInfo ? 'text-[#D8C1A0]' : 'text-[#F7F3ED]/80 hover:text-[#D8C1A0]'
                }`}
                aria-label="Toggle photograph details"
              >
                <Info className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center text-[#F7F3ED]/80 transition-colors hover:text-[#D8C1A0]"
                aria-label="Close viewer (Escape)"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Center Image Canvas */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-6 md:px-16">
            <button
              type="button"
              onClick={onPrev}
              className="absolute left-3 z-10 flex h-12 w-12 items-center justify-center border border-[#D8C1A0]/28 bg-[#10100F]/65 text-[#F7F3ED] transition-all hover:border-[#D8C1A0] hover:text-[#D8C1A0] md:left-6"
              aria-label="Previous photograph"
            >
              <ChevronLeft className="h-5 w-5 stroke-[1.5]" />
            </button>

            <AnimatePresence mode="wait">
              <motion.img
                key={photo.id}
                src={photo.optimizedPath}
                alt={photo.alt}
                onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
                initial={{ opacity: 0, scale: 0.985, rotate: getPhotoRotationDeg(photo.filename) }}
                animate={{
                  opacity: 1,
                  scale: zoomed ? 1.45 : 1,
                  rotate: getPhotoRotationDeg(photo.filename),
                }}
                exit={{ opacity: 0, scale: 0.985, rotate: getPhotoRotationDeg(photo.filename) }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-[82vh] max-w-full select-none object-contain ${
                  zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />
            </AnimatePresence>

            <button
              type="button"
              onClick={onNext}
              className="absolute right-3 z-10 flex h-12 w-12 items-center justify-center border border-[#D8C1A0]/28 bg-[#10100F]/65 text-[#F7F3ED] transition-all hover:border-[#D8C1A0] hover:text-[#D8C1A0] md:right-6"
              aria-label="Next photograph"
            >
              <ChevronRight className="h-5 w-5 stroke-[1.5]" />
            </button>
          </div>

          {/* Metadata Drawer */}
          <AnimatePresence>
            {showInfo && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="border-t border-[#D8C1A0]/16 bg-[#10100F] px-6 py-4 text-center text-xs text-[#F7F3ED]/75"
              >
                <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2 uppercase tracking-[0.2em]">
                  <span>{photo.filename}</span>
                  <span>
                    {photo.width} × {photo.height}px
                  </span>
                  <span>Grade: {photo.editingPreset}</span>
                  <span className="text-[#D8C1A0]">Original preserved</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
