import React, { useState } from 'react';
import type { PhotoRecord } from '../types/album';
import {
  getRotatedImgStyle,
  getVisualAspectRatio,
  isPhotoQuarterTurned,
} from '../utils/imageOrientation';

interface MasonryTileProps {
  photo: PhotoRecord;
  onInspect: (photo: PhotoRecord) => void;
}

const MasonryTile: React.FC<MasonryTileProps> = ({ photo, onInspect }) => {
  const [loaded, setLoaded] = useState(false);
  const rotatedStyle = getRotatedImgStyle(photo);
  const isQuarterRotated = isPhotoQuarterTurned(photo.filename);

  return (
    <button
      type="button"
      onClick={() => onInspect(photo)}
      data-cursor="View"
      className="group relative mb-4 block w-full break-inside-avoid overflow-hidden border border-[#F7F3ED]/8 bg-[#10100F] text-left transition-colors duration-300 hover:border-[#D8C1A0]/45 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C1A0] md:mb-6"
    >
      <div
        className={`relative w-full overflow-hidden ${!loaded ? 'img-skeleton-dark' : ''}`}
        style={{ aspectRatio: getVisualAspectRatio(photo) }}
      >
        <img
          src={photo.thumbnailPath}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          style={rotatedStyle}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full ${
            isQuarterRotated ? 'object-contain' : 'object-cover'
          } transition-all duration-700 ease-out ${
            rotatedStyle ? '' : 'group-hover:scale-[1.04]'
          } ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="pointer-events-none absolute inset-0 bg-[#10100F]/0 transition-colors duration-300 group-hover:bg-[#10100F]/22" />
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="border border-[#D8C1A0]/35 bg-[#10100F]/80 px-2.5 py-1 text-[9px] uppercase tracking-[0.22em] text-[#F7F3ED]">
            Plate {String(photo.displayOrder).padStart(3, '0')}
          </span>
          {photo.isDuplicate && (
            <span className="bg-[#B69A72]/90 px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-[#10100F]">
              Similar
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

interface MasonryGridProps {
  photos: PhotoRecord[];
  onInspect: (photo: PhotoRecord) => void;
}

export const MasonryGrid: React.FC<MasonryGridProps> = ({ photos, onInspect }) => {
  return (
    <div className="columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3 xl:columns-4">
      {photos.map((photo) => (
        <MasonryTile key={photo.id} photo={photo} onInspect={onInspect} />
      ))}
    </div>
  );
};
