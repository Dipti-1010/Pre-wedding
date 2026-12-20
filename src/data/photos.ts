import type { AlbumReport, PhotoRecord } from '../types/album';
import rawPhotos from './photos.generated.json';
import rawReport from './report.json';

export const PHOTOS: PhotoRecord[] = rawPhotos as PhotoRecord[];
export const ALBUM_REPORT: AlbumReport = rawReport as AlbumReport;

export const HERO_PHOTO: PhotoRecord | undefined =
  PHOTOS.find((p) => p.isHero) ?? PHOTOS.find((p) => p.orientation === 'landscape') ?? PHOTOS[0];

export const STORY_PHOTO: PhotoRecord | undefined =
  PHOTOS.find((p) => p.isStory) ?? PHOTOS[Math.min(12, PHOTOS.length - 1)];

export const FINAL_PHOTO: PhotoRecord | undefined =
  PHOTOS.find((p) => p.isFinal) ?? PHOTOS[PHOTOS.length - 1];

export const FEATURED_PHOTOS: PhotoRecord[] = (() => {
  const flagged = PHOTOS.filter((p) => p.isFeatured);
  if (flagged.length >= 12) return flagged.slice(0, 20);
  // Gracefully select evenly spaced highlights if fewer are flagged
  const step = Math.max(1, Math.floor(PHOTOS.length / 16));
  const picked: PhotoRecord[] = [];
  for (let i = 0; i < PHOTOS.length && picked.length < 16; i += step) {
    picked.push(PHOTOS[i]);
  }
  return picked;
})();
