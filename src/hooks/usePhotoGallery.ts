import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PhotoRecord } from '../types/album';
import { getPhotosForChapter } from '../data/chapters';

export type GalleryViewMode = 'editorial' | 'masonry';

export function usePhotoGallery(allPhotos: PhotoRecord[]) {
  const [activeChapterId, setActiveChapterId] = useState<string>('all');
  const [viewMode, setViewMode] = useState<GalleryViewMode>('editorial');
  const [hideNearDuplicates, setHideNearDuplicates] = useState<boolean>(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos = useMemo(() => {
    const byChapter = getPhotosForChapter(allPhotos, activeChapterId);
    if (!hideNearDuplicates) return byChapter;
    return byChapter.filter((p) => !p.isDuplicate);
  }, [allPhotos, activeChapterId, hideNearDuplicates]);

  const openLightbox = useCallback(
    (photo: PhotoRecord, sourceList?: PhotoRecord[]) => {
      const targetList = sourceList ?? visiblePhotos;
      const idx = targetList.findIndex((item) => item.id === photo.id);
      if (idx >= 0) {
        if (sourceList) {
          // When opening from Hero/Story/Featured, locate inside full collection so user can browse seamlessly
          const globalIdx = allPhotos.findIndex((item) => item.id === photo.id);
          setActiveChapterId('all');
          setHideNearDuplicates(false);
          setLightboxIndex(globalIdx >= 0 ? globalIdx : 0);
        } else {
          setLightboxIndex(idx);
        }
      } else {
        const globalIdx = allPhotos.findIndex((item) => item.id === photo.id);
        setActiveChapterId('all');
        setHideNearDuplicates(false);
        setLightboxIndex(globalIdx >= 0 ? globalIdx : 0);
      }
    },
    [allPhotos, visiblePhotos]
  );

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev + 1) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || visiblePhotos.length === 0) return null;
      return (prev - 1 + visiblePhotos.length) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  // Global keyboard support while lightbox is open
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') showNext();
      else if (e.key === 'ArrowLeft') showPrev();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showNext, showPrev]);

  const currentLightboxPhoto =
    lightboxIndex !== null && visiblePhotos[lightboxIndex] ? visiblePhotos[lightboxIndex] : null;

  return {
    activeChapterId,
    setActiveChapterId,
    viewMode,
    setViewMode,
    hideNearDuplicates,
    setHideNearDuplicates,
    visiblePhotos,
    lightboxIndex,
    currentLightboxPhoto,
    openLightbox,
    closeLightbox,
    showNext,
    showPrev,
  };
}
