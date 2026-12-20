import type { CSSProperties, SyntheticEvent } from 'react';
import type { PhotoRecord } from '../types/album';

/**
 * Automatically falls back to the photo's thumbnail WebP if an optimized/edited
 * derivative is missing on disk or returns 404 in deployment.
 */
export function handleImgFallback(
  e: SyntheticEvent<HTMLImageElement>,
  fallbackSrc?: string
): void {
  const img = e.currentTarget;
  if (!fallbackSrc || img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = fallbackSrc;
}

/**
 * Per-image manual rotation overrides (in degrees, clockwise positive; -90 = anticlockwise).
 * Used when a camera saved a photo without an EXIF orientation tag.
 */
const MANUAL_ROTATION_DEG: Record<string, number> = {
  '_KUN9943.JPG': -90,
};

export function getPhotoRotationDeg(filename: string): number {
  return MANUAL_ROTATION_DEG[filename.toUpperCase()] ?? 0;
}

export function isPhotoQuarterTurned(filename: string): boolean {
  const deg = Math.abs(getPhotoRotationDeg(filename)) % 180;
  return deg === 90;
}

/**
 * Returns the visual aspect ratio string for a photo's container after manual rotation.
 */
export function getVisualAspectRatio(photo: PhotoRecord): string {
  if (isPhotoQuarterTurned(photo.filename)) {
    return `${photo.height} / ${photo.width}`;
  }
  return `${photo.width} / ${photo.height}`;
}

/**
 * Inline style to rotate a photo cleanly around its center inside an aspect-matched box
 * so it fills edge-to-edge with zero black bars or distortion.
 */
export function getRotatedImgStyle(photo: PhotoRecord): CSSProperties | undefined {
  const deg = getPhotoRotationDeg(photo.filename);
  if (deg === 0) return undefined;

  if (isPhotoQuarterTurned(photo.filename)) {
    const scale = Math.max(photo.width / photo.height, photo.height / photo.width);
    return {
      transform: `rotate(${deg}deg) scale(${scale})`,
      transformOrigin: 'center center',
    };
  }

  return {
    transform: `rotate(${deg}deg)`,
    transformOrigin: 'center center',
  };
}
