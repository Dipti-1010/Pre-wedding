import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Grid2X2, LayoutGrid, SlidersHorizontal } from 'lucide-react';
import { ALBUM_CONFIG } from '../data/albumConfig';
import type { ChapterRecord, PhotoRecord } from '../types/album';
import type { GalleryViewMode } from '../hooks/usePhotoGallery';
import { MasonryGrid } from './MasonryGrid';
import { SplitHeadline } from './CinematicPrimitives';
import { FloralBackdrop } from './FloralBackdrop';
import {
  getRotatedImgStyle,
  getVisualAspectRatio,
  handleImgFallback,
  isPhotoQuarterTurned,
} from '../utils/imageOrientation';

interface PhotoGalleryProps {
  photos: PhotoRecord[];
  totalAllPhotos: number;
  chapters: ChapterRecord[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  viewMode: GalleryViewMode;
  onChangeViewMode: (mode: GalleryViewMode) => void;
  hideNearDuplicates: boolean;
  onToggleDuplicates: () => void;
  duplicateCount: number;
  onInspect: (photo: PhotoRecord) => void;
}

interface PhotoFrameProps {
  photo: PhotoRecord;
  useHighRes?: boolean;
  className?: string;
  aspectClass?: string;
  onInspect: (photo: PhotoRecord) => void;
}

const PhotoFrame: React.FC<PhotoFrameProps> = ({
  photo,
  useHighRes = false,
  className = '',
  aspectClass,
  onInspect,
}) => {
  const rotatedStyle = getRotatedImgStyle(photo);
  const isQuarterRotated = isPhotoQuarterTurned(photo.filename);

  return (
    <motion.button
      type="button"
      onClick={() => onInspect(photo)}
      data-cursor="View"
      initial={{ opacity: 0.92, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative block w-full overflow-hidden border border-[#F7F3ED]/8 bg-[#1A1816] text-left transition-colors duration-300 hover:border-[#D8C1A0]/45 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C1A0] ${className}`}
    >
      <div
        className={`relative w-full overflow-hidden bg-[#1A1816] ${aspectClass ?? ''}`}
        style={aspectClass ? undefined : { aspectRatio: getVisualAspectRatio(photo) }}
      >
        <img
          src={useHighRes ? photo.optimizedPath : photo.thumbnailPath}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          style={rotatedStyle}
          onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
          className={`h-full w-full opacity-100 ${
            isQuarterRotated ? 'object-contain' : 'object-cover'
          } transition-transform duration-[950ms] ease-out ${
            rotatedStyle ? '' : 'group-hover:scale-[1.035]'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-[#10100F]/0 transition-colors duration-300 group-hover:bg-[#10100F]/18" />
        <span className="pointer-events-none absolute bottom-3 left-3 border border-[#D8C1A0]/35 bg-[#10100F]/80 px-2.5 py-1 text-[9px] uppercase tracking-[0.22em] text-[#F7F3ED] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          Plate {String(photo.displayOrder).padStart(3, '0')}
        </span>
      </div>
    </motion.button>
  );
};

type EditorialBlock =
  | { kind: 'full'; photos: [PhotoRecord] }
  | { kind: 'pair'; photos: [PhotoRecord, PhotoRecord] }
  | { kind: 'triptych'; photos: [PhotoRecord, PhotoRecord, PhotoRecord] }
  | { kind: 'asymmetric-left'; photos: [PhotoRecord, PhotoRecord] }
  | { kind: 'asymmetric-right'; photos: [PhotoRecord, PhotoRecord] };

function chunkIntoEditorialBlocks(list: PhotoRecord[]): EditorialBlock[] {
  const blocks: EditorialBlock[] = [];
  let i = 0;
  let pattern = 0;

  while (i < list.length) {
    const remaining = list.length - i;
    const current = list[i];

    if (remaining >= 1 && pattern % 5 === 0 && current.orientation === 'landscape') {
      blocks.push({ kind: 'full', photos: [list[i]] });
      i += 1;
    } else if (remaining >= 3 && pattern % 5 === 2) {
      blocks.push({ kind: 'triptych', photos: [list[i], list[i + 1], list[i + 2]] });
      i += 3;
    } else if (remaining >= 2 && pattern % 5 === 1) {
      blocks.push({ kind: 'asymmetric-left', photos: [list[i], list[i + 1]] });
      i += 2;
    } else if (remaining >= 2 && pattern % 5 === 3) {
      blocks.push({ kind: 'asymmetric-right', photos: [list[i], list[i + 1]] });
      i += 2;
    } else if (remaining >= 2) {
      blocks.push({ kind: 'pair', photos: [list[i], list[i + 1]] });
      i += 2;
    } else {
      blocks.push({ kind: 'full', photos: [list[i]] });
      i += 1;
    }
    pattern += 1;
  }

  return blocks;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  photos,
  totalAllPhotos,
  chapters,
  activeChapterId,
  onSelectChapter,
  viewMode,
  onChangeViewMode,
  hideNearDuplicates,
  onToggleDuplicates,
  duplicateCount,
  onInspect,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(60);

  const displayedPhotos = useMemo(() => {
    return photos.slice(0, visibleCount);
  }, [photos, visibleCount]);

  const editorialBlocks = useMemo(
    () => chunkIntoEditorialBlocks(displayedPhotos),
    [displayedPhotos]
  );

  const activeChapter = chapters.find((c) => c.id === activeChapterId);
  const hasMore = visibleCount < photos.length;

  const handleChapterChange = (id: string) => {
    onSelectChapter(id);
    setVisibleCount(id === 'all' ? 60 : 120);
  };

  return (
    <section
      id="gallery"
      className="relative bg-[#171614] py-24 text-[#F7F3ED] md:py-36"
      aria-labelledby="gallery-heading"
    >
      {/* Subtle theater ambient glow behind gallery */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[500px]"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(182,154,114,0.12) 0%, rgba(23,22,20,0) 75%)',
        }}
      />

      {/* Animated White Jasmine & Pink Flower Botanical Backdrop */}
      <FloralBackdrop />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 md:px-10 lg:px-12">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#D8C1A0]">
            {activeChapter
              ? `Chapter ${String(activeChapter.order).padStart(2, '0')}`
              : ALBUM_CONFIG.galleryEyebrow}
          </p>
          <SplitHeadline
            text={activeChapter ? activeChapter.title : ALBUM_CONFIG.galleryTitle}
            as="h2"
            className="mt-4 font-editorial text-4xl font-light text-[#F7F3ED] sm:text-5xl md:text-6xl"
          />
          <p className="mt-4 text-[15px] leading-relaxed text-[#F7F3ED]/68">
            {activeChapter ? activeChapter.subtitle : ALBUM_CONFIG.gallerySubtitle}
          </p>
        </div>

        {/* Dark Cinema Controls Bar */}
        <div className="sticky top-[56px] z-30 -mx-5 mt-12 border-y border-[#D8C1A0]/16 bg-[#10100F]/92 px-5 py-3.5 backdrop-blur-md md:top-[60px] md:-mx-10 md:px-10 lg:-mx-12 lg:px-12">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Chapter Tabs */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
              <button
                type="button"
                onClick={() => handleChapterChange('all')}
                className={`shrink-0 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors ${
                  activeChapterId === 'all'
                    ? 'bg-[#D8C1A0] text-[#10100F]'
                    : 'text-[#F7F3ED]/68 hover:text-[#F7F3ED]'
                }`}
              >
                All ({totalAllPhotos})
              </button>
              {chapters.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleChapterChange(chapter.id)}
                  className={`shrink-0 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors ${
                    activeChapterId === chapter.id
                      ? 'bg-[#D8C1A0] text-[#10100F]'
                      : 'text-[#F7F3ED]/68 hover:text-[#F7F3ED]'
                  }`}
                >
                  {chapter.title} ({chapter.count})
                </button>
              ))}
            </div>

            {/* Right Controls */}
            <div className="flex items-center justify-between gap-4 lg:justify-end">
              {duplicateCount > 0 && (
                <button
                  type="button"
                  onClick={onToggleDuplicates}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                    hideNearDuplicates
                      ? 'border-[#D8C1A0] bg-[#D8C1A0] text-[#10100F]'
                      : 'border-[#D8C1A0]/35 text-[#F7F3ED]/75 hover:border-[#D8C1A0]'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>{hideNearDuplicates ? 'Unique Only' : 'All Frames'}</span>
                </button>
              )}

              <div
                className="flex items-center border border-[#D8C1A0]/35"
                role="group"
                aria-label="Gallery layout"
              >
                <button
                  type="button"
                  onClick={() => onChangeViewMode('editorial')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                    viewMode === 'editorial'
                      ? 'bg-[#D8C1A0] text-[#10100F]'
                      : 'text-[#F7F3ED]/68 hover:text-[#F7F3ED]'
                  }`}
                  aria-pressed={viewMode === 'editorial'}
                >
                  <LayoutGrid className="h-3 w-3" />
                  <span>Editorial</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeViewMode('masonry')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                    viewMode === 'masonry'
                      ? 'bg-[#D8C1A0] text-[#10100F]'
                      : 'text-[#F7F3ED]/68 hover:text-[#F7F3ED]'
                  }`}
                  aria-pressed={viewMode === 'masonry'}
                >
                  <Grid2X2 className="h-3 w-3" />
                  <span>Masonry</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery Body (exact preserved photo ordering & layout structures) */}
        <div className="mt-12 md:mt-16">
          {photos.length === 0 ? (
            <div className="border border-dashed border-[#D8C1A0]/35 bg-[#10100F] px-6 py-20 text-center">
              <p className="font-editorial text-3xl font-light text-[#F7F3ED]">
                Your album manifest is ready to be generated.
              </p>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#F7F3ED]/68">
                Run <code className="bg-[#252321] px-2 py-0.5 text-[#D8C1A0]">python scripts/process_photos.py</code> in your terminal to process all 340 photographs from <code className="bg-[#252321] px-2 py-0.5 text-[#D8C1A0]">Preewedding/</code> non-destructively into color-graded WebP derivatives.
              </p>
            </div>
          ) : viewMode === 'masonry' ? (
            <MasonryGrid photos={displayedPhotos} onInspect={onInspect} />
          ) : (
            <div className="space-y-8 md:space-y-14">
              {editorialBlocks.map((block, idx) => {
                if (block.kind === 'full') {
                  const [p] = block.photos;
                  return (
                    <div key={`b-${idx}`} className="w-full">
                      <PhotoFrame
                        photo={p}
                        useHighRes
                        aspectClass="aspect-[16/10] md:aspect-[16/9]"
                        onInspect={onInspect}
                      />
                    </div>
                  );
                }

                if (block.kind === 'pair') {
                  const [p1, p2] = block.photos;
                  return (
                    <div key={`b-${idx}`} className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                      <PhotoFrame photo={p1} onInspect={onInspect} />
                      <PhotoFrame photo={p2} onInspect={onInspect} />
                    </div>
                  );
                }

                if (block.kind === 'asymmetric-left') {
                  const [p1, p2] = block.photos;
                  return (
                    <div
                      key={`b-${idx}`}
                      className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8"
                    >
                      <div className="md:col-span-7">
                        <PhotoFrame photo={p1} useHighRes onInspect={onInspect} />
                      </div>
                      <div className="md:col-span-5">
                        <PhotoFrame photo={p2} onInspect={onInspect} />
                      </div>
                    </div>
                  );
                }

                if (block.kind === 'asymmetric-right') {
                  const [p1, p2] = block.photos;
                  return (
                    <div
                      key={`b-${idx}`}
                      className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8"
                    >
                      <div className="md:col-span-5">
                        <PhotoFrame photo={p1} onInspect={onInspect} />
                      </div>
                      <div className="md:col-span-7">
                        <PhotoFrame photo={p2} useHighRes onInspect={onInspect} />
                      </div>
                    </div>
                  );
                }

                const [p1, p2, p3] = block.photos;
                return (
                  <div
                    key={`b-${idx}`}
                    className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 md:gap-6"
                  >
                    <PhotoFrame photo={p1} aspectClass="aspect-[3/4]" onInspect={onInspect} />
                    <PhotoFrame photo={p2} aspectClass="aspect-[3/4]" onInspect={onInspect} />
                    <PhotoFrame
                      photo={p3}
                      aspectClass="aspect-[3/4]"
                      className="sm:col-span-2 md:col-span-1"
                      onInspect={onInspect}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Progressive Reveal Footer */}
          {photos.length > 0 && (
            <div className="mt-16 flex flex-col items-center gap-5 border-t border-[#D8C1A0]/18 pt-12 text-center">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#D8C1A0]">
                Showing {displayedPhotos.length} of {photos.length} Photographs
              </p>

              {hasMore && (
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 60)}
                    className="border border-[#D8C1A0] bg-[#D8C1A0] px-8 py-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#10100F] transition-colors hover:bg-transparent hover:text-[#D8C1A0]"
                  >
                    Load More Plates
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(photos.length)}
                    className="border border-[#F7F3ED]/28 px-8 py-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#F7F3ED] transition-colors hover:border-[#D8C1A0] hover:text-[#D8C1A0]"
                  >
                    Reveal All {photos.length}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
