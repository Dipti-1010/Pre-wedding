export type Orientation = 'portrait' | 'landscape' | 'square';

export type ChapterLayout =
  | 'editorial'
  | 'asymmetric'
  | 'triptych'
  | 'masonry'
  | 'cinematic';

export interface PhotoMetrics {
  luminance: number;
  contrast: number;
  warmth: number;
  saturation: number;
  r_mean: number;
  g_mean: number;
  b_mean: number;
}

export interface PhotoRecord {
  id: string;
  slug: string;
  filename: string;
  originalPath: string;
  chapterId: string;
  width: number;
  height: number;
  aspectRatio: number;
  orientation: Orientation;
  fileSizeBytes: number;
  displayOrder: number;
  editingStatus: string;
  editingPreset: string;
  thumbnailPath: string;
  optimizedPath: string;
  editedPath: string;
  alt: string;
  isHero: boolean;
  isStory: boolean;
  isFinal: boolean;
  isFeatured: boolean;
  metrics: PhotoMetrics;
  isDuplicate: boolean;
  duplicateType: 'exact' | 'near' | null;
  duplicateOf: string | null;
}

export interface ChapterRecord {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  layout: ChapterLayout;
  count: number;
  coverId: string;
  coverThumbnail: string;
  coverOptimized: string;
  coverAlt: string;
}

export interface DuplicatePair {
  type: 'exact' | 'near';
  filename: string;
  duplicateOf: string;
  distance: number;
}

export interface AlbumReport {
  totalDiscovered: number;
  totalIncluded: number;
  exactDuplicates: number;
  nearDuplicates: number;
  totalDuplicates: number;
  editedDerivativesGenerated: number;
  chapterCount: number;
  brokenPaths: number;
  errors: string[];
  processingSeconds: number;
  duplicatePairs: DuplicatePair[];
}
