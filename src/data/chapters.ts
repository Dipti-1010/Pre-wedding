import type { ChapterRecord, PhotoRecord } from '../types/album';
import rawChapters from './chapters.generated.json';

export const CHAPTERS: ChapterRecord[] = rawChapters as ChapterRecord[];

export function getChapterById(id: string): ChapterRecord | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

export function getPhotosForChapter(photos: PhotoRecord[], chapterId: string): PhotoRecord[] {
  if (chapterId === 'all') return photos;
  return photos.filter((p) => p.chapterId === chapterId);
}
