import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StorySection } from './components/StorySection';
import { FeaturedMoments } from './components/FeaturedMoments';
import { AlbumChapters } from './components/AlbumChapters';
import { PhotoGallery } from './components/PhotoGallery';
import { PhotoLightbox } from './components/PhotoLightbox';
import { FinalSection } from './components/FinalSection';
import { Footer } from './components/Footer';
import { PrintedAlbumPage } from './components/PrintedAlbumPage';
import { AtmosphericCanvas } from './components/AtmosphericCanvas';
import { CinemaCursor } from './components/CinemaCursor';
import { ScrollProgressThread } from './components/ScrollProgressThread';
import { SceneDivider } from './components/CinematicPrimitives';
import {
  ALBUM_REPORT,
  FEATURED_PHOTOS,
  FINAL_PHOTO,
  HERO_PHOTO,
  PHOTOS,
  STORY_PHOTO,
} from './data/photos';
import { CHAPTERS } from './data/chapters';
import { usePhotoGallery } from './hooks/usePhotoGallery';

export const App: React.FC = () => {
  const [page, setPage] = useState<'main' | 'printed-album'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#/printed-album'
      ? 'printed-album'
      : 'main'
  );

  useEffect(() => {
    const syncHash = () => {
      setPage(window.location.hash === '#/printed-album' ? 'printed-album' : 'main');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const openPrintedAlbum = () => {
    window.location.hash = '#/printed-album';
    setPage('printed-album');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const backToMain = () => {
    window.location.hash = '';
    setPage('main');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const {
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
  } = usePhotoGallery(PHOTOS);

  const secondaryStoryPhoto = PHOTOS.find((p) => p.filename === '0E3A1785.JPG');

  if (page === 'printed-album') {
    return (
      <MotionConfig reducedMotion="user">
        <div className="film-grain min-h-screen bg-[#0D0C0B] text-[#F7F3ED]">
          <CinemaCursor />
          <PrintedAlbumPage
            allPhotos={PHOTOS}
            onBack={backToMain}
            onInspectPhoto={(photo, scope) => openLightbox(photo, scope)}
          />
          <PhotoLightbox
            photo={currentLightboxPhoto}
            currentIndex={lightboxIndex}
            totalCount={visiblePhotos.length}
            onClose={closeLightbox}
            onNext={showNext}
            onPrev={showPrev}
          />
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="film-grain min-h-screen bg-[#10100F] text-[#F7F3ED]">
        {/* Ambient Cinema Layer */}
        <AtmosphericCanvas />
        <CinemaCursor />
        <ScrollProgressThread />

        <Navbar totalPhotos={PHOTOS.length} />

        <main>
          {/* Scene 01: Dark Cinematic Opening */}
          <Hero
            photo={HERO_PHOTO}
            onInspect={(photo) => openLightbox(photo, PHOTOS)}
          />

          <SceneDivider from="dark" to="light" label="Act I — Prelude" />

          {/* Scene 02: Ivory Editorial Story */}
          <StorySection
            photo={STORY_PHOTO}
            secondaryPhoto={secondaryStoryPhoto}
            totalPhotos={PHOTOS.length}
            chapterCount={CHAPTERS.length}
            onInspect={(photo) => openLightbox(photo, PHOTOS)}
          />

          <SceneDivider from="light" to="dark" label="Act II — Highlights" />

          {/* Scene 03: Deep Charcoal Horizontal Roller-Coaster Reel + Editorial Spreads */}
          <FeaturedMoments
            photos={FEATURED_PHOTOS}
            onInspect={(photo) => openLightbox(photo, PHOTOS)}
          />

          {/* Scene 04: Warm Black Eight-Chapter Stage */}
          <AlbumChapters
            chapters={CHAPTERS}
            activeChapterId={activeChapterId}
            onSelectChapter={setActiveChapterId}
          />

          {/* Scene 05: Deep Charcoal Complete 340-Plate Photo Journey */}
          <PhotoGallery
            photos={visiblePhotos}
            totalAllPhotos={PHOTOS.length}
            chapters={CHAPTERS}
            activeChapterId={activeChapterId}
            onSelectChapter={setActiveChapterId}
            viewMode={viewMode}
            onChangeViewMode={setViewMode}
            hideNearDuplicates={hideNearDuplicates}
            onToggleDuplicates={() => setHideNearDuplicates((v) => !v)}
            duplicateCount={ALBUM_REPORT.totalDuplicates}
            onInspect={(photo) => openLightbox(photo)}
          />

          {/* Scene 06: Warm Black Epilogue with Slow Zoom-Out */}
          <FinalSection
            photo={FINAL_PHOTO}
            onInspect={(photo) => openLightbox(photo, PHOTOS)}
          />
        </main>

        <Footer onOpenPrintedAlbum={openPrintedAlbum} />

        <PhotoLightbox
          photo={currentLightboxPhoto}
          currentIndex={lightboxIndex}
          totalCount={visiblePhotos.length}
          onClose={closeLightbox}
          onNext={showNext}
          onPrev={showPrev}
        />
      </div>
    </MotionConfig>
  );
};

export default App;
