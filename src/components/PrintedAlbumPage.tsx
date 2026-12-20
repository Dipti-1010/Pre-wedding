import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Printer,
  Rows3,
} from 'lucide-react';
import { ALBUM_CONFIG } from '../data/albumConfig';
import { buildPrintedAlbumPages, type PrintedAlbumPageDef } from '../data/printedAlbumPages';
import type { PhotoRecord } from '../types/album';
import { getRotatedImgStyle, handleImgFallback, isPhotoQuarterTurned } from '../utils/imageOrientation';

interface PrintedAlbumPageProps {
  allPhotos: PhotoRecord[];
  onBack: () => void;
  onInspectPhoto: (photo: PhotoRecord, scope: PhotoRecord[]) => void;
}

const THEME_STYLES: Record<
  PrintedAlbumPageDef['theme'],
  {
    bg: string;
    matBg: string;
    text: string;
    muted: string;
    accent: string;
    border: string;
    innerBorder: string;
    diamond: string;
  }
> = {
  ivory: {
    bg: 'bg-[#F6F0E6]',
    matBg: 'bg-[#FCFAF7]',
    text: 'text-[#171614]',
    muted: 'text-[#252321]/70',
    accent: 'text-[#9A7A4E]',
    border: 'border-[#C9AE84]/75',
    innerBorder: 'border-[#C9AE84]/35',
    diamond: 'border-[#9A7A4E]/75 bg-[#F6F0E6]',
  },
  parchment: {
    bg: 'bg-[#FBF7F0]',
    matBg: 'bg-[#FFFFFF]',
    text: 'text-[#171614]',
    muted: 'text-[#252321]/68',
    accent: 'text-[#9A7A4E]',
    border: 'border-[#D5BD98]/70',
    innerBorder: 'border-[#D5BD98]/38',
    diamond: 'border-[#9A7A4E]/70 bg-[#FBF7F0]',
  },
  charcoal: {
    bg: 'bg-[#171614]',
    matBg: 'bg-[#201E1B]',
    text: 'text-[#F7F3ED]',
    muted: 'text-[#F7F3ED]/68',
    accent: 'text-[#D8C1A0]',
    border: 'border-[#D8C1A0]/40',
    innerBorder: 'border-[#D8C1A0]/18',
    diamond: 'border-[#D8C1A0]/65 bg-[#171614]',
  },
  obsidian: {
    bg: 'bg-[#10100F]',
    matBg: 'bg-[#181715]',
    text: 'text-[#F7F3ED]',
    muted: 'text-[#F7F3ED]/70',
    accent: 'text-[#D8C1A0]',
    border: 'border-[#D8C1A0]/45',
    innerBorder: 'border-[#D8C1A0]/20',
    diamond: 'border-[#D8C1A0]/70 bg-[#10100F]',
  },
};

interface RoyalFrameProps {
  photo?: PhotoRecord;
  highRes?: boolean;
  aspectClass?: string;
  roundedClass?: string;
  className?: string;
  matClass?: string;
  showPlateLabel?: boolean;
  onClick?: () => void;
}

const RoyalFrame: React.FC<RoyalFrameProps> = ({
  photo,
  highRes: _highRes = false,
  aspectClass = 'aspect-[3/4]',
  roundedClass = '',
  className = '',
  matClass = '',
  showPlateLabel = false,
  onClick,
}) => {
  if (!photo) return null;
  const rotatedStyle = getRotatedImgStyle(photo);
  const isQuarter = isPhotoQuarterTurned(photo.filename);

  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor="View"
      className={`group relative block w-full overflow-hidden border p-1.5 text-left shadow-[0_20px_50px_-22px_rgba(0,0,0,0.5)] transition-all duration-500 hover:-translate-y-0.5 hover:border-[#D8C1A0] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C1A0] ${roundedClass} ${matClass} ${className}`}
    >
      <div className={`relative w-full overflow-hidden bg-[#10100F] ${aspectClass} ${roundedClass}`}>
        <img
          src={photo.optimizedPath}
          alt={photo.alt}
          loading="lazy"
          style={rotatedStyle}
          onError={(e) => handleImgFallback(e, photo.thumbnailPath)}
          className={`h-full w-full ${
            isQuarter ? 'object-contain' : 'object-cover'
          } transition-transform duration-[1100ms] ease-out ${
            rotatedStyle ? '' : 'group-hover:scale-[1.045]'
          }`}
        />
        {showPlateLabel && (
          <span className="pointer-events-none absolute bottom-2 right-2 bg-[#10100F]/72 px-2 py-0.5 text-[8px] uppercase tracking-[0.22em] text-[#D8C1A0] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            No. {String(photo.displayOrder).padStart(3, '0')}
          </span>
        )}
      </div>
    </button>
  );
};

interface CornerOrnamentProps {
  borderClass: string;
  diamondClass: string;
}

const RoyalPageBorder: React.FC<CornerOrnamentProps> = ({ borderClass, diamondClass }) => (
  <>
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-3 border md:inset-4 ${borderClass}`}
    />
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-[18px] border md:inset-[22px] ${borderClass} opacity-55`}
    />
    {/* Four ornate diamond corner jewels */}
    <span aria-hidden="true" className={`pointer-events-none absolute left-[15px] top-[15px] h-2 w-2 rotate-45 border md:left-[19px] md:top-[19px] ${diamondClass}`} />
    <span aria-hidden="true" className={`pointer-events-none absolute right-[15px] top-[15px] h-2 w-2 rotate-45 border md:right-[19px] md:top-[19px] ${diamondClass}`} />
    <span aria-hidden="true" className={`pointer-events-none absolute bottom-[15px] left-[15px] h-2 w-2 rotate-45 border md:bottom-[19px] md:left-[19px] ${diamondClass}`} />
    <span aria-hidden="true" className={`pointer-events-none absolute bottom-[15px] right-[15px] h-2 w-2 rotate-45 border md:bottom-[19px] md:right-[19px] ${diamondClass}`} />
  </>
);

interface PageSheetProps {
  page: PrintedAlbumPageDef;
  totalPages: number;
  allAlbumPhotos: PhotoRecord[];
  onInspectPhoto: (photo: PhotoRecord, scope: PhotoRecord[]) => void;
  onBackHome: () => void;
}

const PageSheet: React.FC<PageSheetProps> = ({
  page,
  totalPages,
  allAlbumPhotos,
  onInspectPhoto,
  onBackHome,
}) => {
  const t = THEME_STYLES[page.theme];
  const matStyle = `${t.matBg} ${t.border}`;
  const inspect = (p?: PhotoRecord) => {
    if (p) onInspectPhoto(p, allAlbumPhotos);
  };

  return (
    <article
      className={`print-page relative mx-auto flex min-h-[82vh] w-full max-w-[1260px] flex-col justify-between overflow-hidden shadow-[0_42px_96px_-30px_rgba(0,0,0,0.72)] ${t.bg} ${t.text}`}
      aria-label={`Royal Album Folio ${page.pageNumber} of ${totalPages}: ${page.title}`}
    >
      {/* Subtle spine crease */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-black/18 via-black/5 to-transparent print:hidden"
      />
      {/* Subtle golden corner glow on dark folios */}
      {(page.theme === 'obsidian' || page.theme === 'charcoal') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20"
          style={{
            background:
              'radial-gradient(circle, rgba(216,193,160,0.34) 0%, rgba(16,16,15,0) 70%)',
          }}
        />
      )}

      <RoyalPageBorder borderClass={t.border} diamondClass={t.diamond} />

      {/* Top Folio Header */}
      {page.layout !== 'royal-cover' && page.layout !== 'royal-back-cover' && (
        <header className="relative z-10 flex items-center justify-between px-9 pt-8 md:px-14 md:pt-11">
          <span className={`text-[9px] font-medium uppercase tracking-[0.34em] ${t.accent}`}>
            {page.chapterTag}
          </span>
          <span className={`hidden font-editorial text-sm italic sm:inline ${t.muted}`}>
            {ALBUM_CONFIG.coupleNames}
          </span>
          <span className={`text-[9px] font-medium uppercase tracking-[0.3em] ${t.muted}`}>
            {page.photos.length} Unique Plates
          </span>
        </header>
      )}

      {/* Main Spread Canvas */}
      <div className="relative z-10 flex flex-1 flex-col justify-center px-8 py-8 md:px-14 md:py-10">
        {/* 1. ROYAL COVER (4 UNIQUE IMAGES) */}
        {page.layout === 'royal-cover' && (
          <div className="relative flex min-h-[76vh] w-full flex-col justify-between overflow-hidden p-4 md:p-8">
            {page.photos[0] && (
              <img
                src={page.photos[0].optimizedPath}
                alt={page.photos[0].alt}
                onError={(e) => handleImgFallback(e, page.photos[0].thumbnailPath)}
                className="absolute inset-0 h-full w-full object-cover object-[50%_55%]"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#10100F]/55 via-[#10100F]/22 to-[#10100F]/92" />

            {/* Top Crest */}
            <div className="relative z-10 pt-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D8C1A0]/70 bg-[#10100F]/55 font-editorial text-lg tracking-[0.2em] text-[#D8C1A0] backdrop-blur-sm">
                {ALBUM_CONFIG.monogram}
              </div>
              <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.42em] text-[#D8C1A0]">
                The Royal Pre-Wedding Album · Volume I
              </p>
            </div>

            {/* Center Title */}
            <div className="relative z-10 my-8 text-center">
              <h1 className="font-editorial text-5xl font-light tracking-[0.04em] text-[#F7F3ED] sm:text-6xl md:text-7xl lg:text-[5.2rem]">
                {page.title}
              </h1>
              <div className="mx-auto my-5 flex max-w-xs items-center justify-center gap-4">
                <span className="h-px flex-1 bg-[#D8C1A0]/65" />
                <span className="h-2 w-2 rotate-45 border border-[#D8C1A0]" />
                <span className="h-px flex-1 bg-[#D8C1A0]/65" />
              </div>
              <p className="font-editorial text-xl font-light italic text-[#F7F3ED]/92 md:text-2xl">
                {page.subtitle}
              </p>
            </div>

            {/* Bottom 3 Overlapping Royal Cameo Insets */}
            <div className="relative z-10 mx-auto grid w-full max-w-3xl grid-cols-3 items-end gap-4 pb-5 md:gap-6 md:pb-8">
              <div className="translate-y-1 -rotate-2">
                <RoyalFrame
                  photo={page.photos[1]}
                  aspectClass="aspect-[4/3]"
                  matClass="bg-[#171614] border-[#D8C1A0]/65"
                  onClick={() => inspect(page.photos[1])}
                />
              </div>
              <div className="-translate-y-2 scale-[1.06]">
                <RoyalFrame
                  photo={page.photos[2]}
                  highRes
                  aspectClass="aspect-[3/4]"
                  roundedClass="rounded-t-full"
                  matClass="bg-[#171614] border-[#D8C1A0]/80"
                  onClick={() => inspect(page.photos[2])}
                />
              </div>
              <div className="translate-y-1 rotate-2">
                <RoyalFrame
                  photo={page.photos[3]}
                  aspectClass="aspect-[4/3]"
                  matClass="bg-[#171614] border-[#D8C1A0]/65"
                  onClick={() => inspect(page.photos[3])}
                />
              </div>
            </div>
          </div>
        )}

        {/* 2. PALACE ARCH QUARTET (4 UNIQUE IMAGES) */}
        {page.layout === 'palace-arch-quartet' && (
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-7">
            {/* Left stacked editorial pair + quote */}
            <div className="space-y-5 md:col-span-4">
              <RoyalFrame
                photo={page.photos[1]}
                aspectClass="aspect-[4/3]"
                matClass={`${matStyle} md:-rotate-1`}
                showPlateLabel
                onClick={() => inspect(page.photos[1])}
              />
              <div className="py-2 text-center md:text-right">
                <h2 className="font-editorial text-3xl font-light md:text-4xl">{page.title}</h2>
                <p className={`mt-2 font-editorial text-lg italic leading-snug ${t.accent}`}>
                  {page.quote}
                </p>
              </div>
              <RoyalFrame
                photo={page.photos[2]}
                aspectClass="aspect-[4/3]"
                matClass={`${matStyle} md:translate-x-4 md:rotate-1`}
                showPlateLabel
                onClick={() => inspect(page.photos[2])}
              />
            </div>

            {/* Centerpiece Royal Arch Hero */}
            <div className="relative md:col-span-5">
              <div className={`rounded-t-full border p-2.5 ${t.border}`}>
                <RoyalFrame
                  photo={page.photos[0]}
                  highRes
                  aspectClass="aspect-[3/4]"
                  roundedClass="rounded-t-full"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[0])}
                />
              </div>
            </div>

            {/* Right tall portrait + caption */}
            <div className="space-y-5 md:col-span-3">
              <RoyalFrame
                photo={page.photos[3]}
                aspectClass="aspect-[3/4]"
                matClass={matStyle}
                showPlateLabel
                onClick={() => inspect(page.photos[3])}
              />
              <p className={`text-center text-xs leading-relaxed md:text-left ${t.muted}`}>
                {page.subtitle}
              </p>
            </div>
          </div>
        )}

        {/* 3. HEIRLOOM OVERLAP SPREAD (4 UNIQUE IMAGES) */}
        {page.layout === 'heirloom-overlap-spread' && (
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            {/* Large left master frame */}
            <div className="relative md:col-span-6">
              <RoyalFrame
                photo={page.photos[0]}
                highRes
                aspectClass="aspect-[4/5]"
                matClass={matStyle}
                showPlateLabel
                onClick={() => inspect(page.photos[0])}
              />
              {/* Floating overlapping cameo inset */}
              <div className="relative z-20 -mt-12 ml-auto mr-2 w-2/3 md:-mr-10 md:-mt-24 md:w-3/5">
                <RoyalFrame
                  photo={page.photos[1]}
                  aspectClass="aspect-[4/3]"
                  matClass={`${matStyle} rotate-1 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)]`}
                  showPlateLabel
                  onClick={() => inspect(page.photos[1])}
                />
              </div>
            </div>

            {/* Right editorial cascade */}
            <div className="flex flex-col justify-between space-y-6 md:col-span-6 md:pl-10">
              <div className="text-center md:text-left">
                <h2 className="font-editorial text-4xl font-light leading-[1.1] md:text-5xl">
                  {page.title}
                </h2>
                <div className={`mx-auto my-4 h-px w-14 md:mx-0 ${t.border} border-t`} />
                <p className={`text-sm leading-relaxed ${t.muted}`}>{page.subtitle}</p>
              </div>

              <div className="grid grid-cols-2 items-center gap-5">
                <RoyalFrame
                  photo={page.photos[2]}
                  aspectClass="aspect-[3/4]"
                  matClass={`${matStyle} -rotate-1`}
                  showPlateLabel
                  onClick={() => inspect(page.photos[2])}
                />
                <RoyalFrame
                  photo={page.photos[3]}
                  aspectClass="aspect-[3/4]"
                  matClass={`${matStyle} translate-y-4 rotate-1`}
                  showPlateLabel
                  onClick={() => inspect(page.photos[3])}
                />
              </div>

              <p className={`pt-2 font-editorial text-xl italic ${t.accent}`}>{page.quote}</p>
            </div>
          </div>
        )}

        {/* 4. CINEMATIC PANORAMA + TRIPTCH (4 UNIQUE IMAGES) */}
        {page.layout === 'cinematic-panorama-trio' && (
          <div className="space-y-7">
            <div className="relative">
              <RoyalFrame
                photo={page.photos[0]}
                highRes
                aspectClass="aspect-[16/9] md:aspect-[21/9]"
                matClass={matStyle}
                showPlateLabel
                onClick={() => inspect(page.photos[0])}
              />
              {/* Centered overlapping title ribbon */}
              <div className="relative z-20 mx-auto -mt-8 max-w-md border px-6 py-3 text-center shadow-lg md:-mt-10 md:px-10" style={{ borderColor: 'rgba(216,193,160,0.65)', backgroundColor: page.theme === 'obsidian' ? '#10100F' : page.theme === 'charcoal' ? '#171614' : '#FCFAF7' }}>
                <h2 className="font-editorial text-2xl font-light md:text-3xl">{page.title}</h2>
                <p className={`mt-0.5 text-[10px] uppercase tracking-[0.26em] ${t.accent}`}>
                  {page.subtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-3 md:gap-7">
              <RoyalFrame
                photo={page.photos[1]}
                aspectClass="aspect-[4/3]"
                matClass={`${matStyle} md:-rotate-1`}
                showPlateLabel
                onClick={() => inspect(page.photos[1])}
              />
              <RoyalFrame
                photo={page.photos[2]}
                highRes
                aspectClass="aspect-[3/4]"
                roundedClass="rounded-t-full"
                matClass={`${matStyle} md:-translate-y-2`}
                showPlateLabel
                onClick={() => inspect(page.photos[2])}
              />
              <RoyalFrame
                photo={page.photos[3]}
                aspectClass="aspect-[4/3]"
                matClass={`${matStyle} md:rotate-1`}
                showPlateLabel
                onClick={() => inspect(page.photos[3])}
              />
            </div>

            <p className={`text-center font-editorial text-xl italic ${t.accent}`}>{page.quote}</p>
          </div>
        )}

        {/* 5. ROYAL SYMMETRY FIVE (5 UNIQUE IMAGES) */}
        {page.layout === 'royal-symmetry-five' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="font-editorial text-4xl font-light md:text-5xl">{page.title}</h2>
              <p className={`mt-1.5 font-editorial text-lg italic ${t.accent}`}>{page.quote}</p>
            </div>

            <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-6">
              {/* Left pillar: 2 stacked */}
              <div className="grid grid-cols-2 gap-4 md:col-span-3 md:grid-cols-1">
                <RoyalFrame
                  photo={page.photos[1]}
                  aspectClass="aspect-[4/3]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[1])}
                />
                <RoyalFrame
                  photo={page.photos[2]}
                  aspectClass="aspect-[4/3]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[2])}
                />
              </div>

              {/* Center Royal Arch Crown */}
              <div className="md:col-span-6">
                <div className={`rounded-t-full border p-2.5 ${t.border}`}>
                  <RoyalFrame
                    photo={page.photos[0]}
                    highRes
                    aspectClass="aspect-[2/3] sm:aspect-[3/4]"
                    roundedClass="rounded-t-full"
                    matClass={matStyle}
                    showPlateLabel
                    onClick={() => inspect(page.photos[0])}
                  />
                </div>
              </div>

              {/* Right pillar: 2 stacked */}
              <div className="grid grid-cols-2 gap-4 md:col-span-3 md:grid-cols-1">
                <RoyalFrame
                  photo={page.photos[3]}
                  aspectClass="aspect-[4/3]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[3])}
                />
                <RoyalFrame
                  photo={page.photos[4]}
                  aspectClass="aspect-[4/3]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[4])}
                />
              </div>
            </div>

            <p className={`text-center text-xs uppercase tracking-[0.26em] ${t.muted}`}>
              {page.subtitle}
            </p>
          </div>
        )}

        {/* 6. EDITORIAL RIBBON FOUR (4 UNIQUE IMAGES) */}
        {page.layout === 'editorial-ribbon-four' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <RoyalFrame
                  photo={page.photos[0]}
                  highRes
                  aspectClass="aspect-[3/4]"
                  matClass={`${matStyle} md:-rotate-1`}
                  showPlateLabel
                  onClick={() => inspect(page.photos[0])}
                />
              </div>
              <div className="flex flex-col justify-between gap-6 md:col-span-7">
                <div className="text-center md:pl-4 md:text-left">
                  <h2 className="font-editorial text-4xl font-light md:text-5xl">{page.title}</h2>
                  <p className={`mt-2 text-sm ${t.muted}`}>{page.subtitle}</p>
                </div>
                <div className="grid grid-cols-2 gap-5 md:gap-6">
                  <RoyalFrame
                    photo={page.photos[1]}
                    aspectClass="aspect-[4/3]"
                    matClass={`${matStyle} md:-translate-y-2`}
                    showPlateLabel
                    onClick={() => inspect(page.photos[1])}
                  />
                  <RoyalFrame
                    photo={page.photos[2]}
                    aspectClass="aspect-[4/3]"
                    matClass={`${matStyle} md:translate-y-4`}
                    showPlateLabel
                    onClick={() => inspect(page.photos[2])}
                  />
                </div>
                <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <RoyalFrame
                      photo={page.photos[3]}
                      aspectClass="aspect-[16/10]"
                      matClass={`${matStyle} md:rotate-1`}
                      showPlateLabel
                      onClick={() => inspect(page.photos[3])}
                    />
                  </div>
                  <p className={`text-center font-editorial text-xl italic md:col-span-5 md:text-left ${t.accent}`}>
                    {page.quote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. JEWEL MOSAIC SIX (6 UNIQUE IMAGES) */}
        {page.layout === 'jewel-mosaic-six' && (
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-between gap-2 text-center md:flex-row md:text-left">
              <div>
                <h2 className="font-editorial text-4xl font-light md:text-5xl">{page.title}</h2>
                <p className={`mt-1 text-sm ${t.muted}`}>{page.subtitle}</p>
              </div>
              <p className={`max-w-xs font-editorial text-lg italic ${t.accent}`}>{page.quote}</p>
            </div>

            <div className="grid grid-cols-2 gap-3.5 md:grid-cols-12 md:gap-4">
              <div className="col-span-2 md:col-span-5 md:row-span-2">
                <RoyalFrame
                  photo={page.photos[0]}
                  highRes
                  aspectClass="aspect-[4/5] md:h-full"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[0])}
                />
              </div>
              <div className="md:col-span-4">
                <RoyalFrame
                  photo={page.photos[1]}
                  aspectClass="aspect-[4/3]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[1])}
                />
              </div>
              <div className="md:col-span-3">
                <RoyalFrame
                  photo={page.photos[2]}
                  aspectClass="aspect-[4/3]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[2])}
                />
              </div>
              <div className="md:col-span-3">
                <RoyalFrame
                  photo={page.photos[3]}
                  aspectClass="aspect-[3/4]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[3])}
                />
              </div>
              <div className="md:col-span-2">
                <RoyalFrame
                  photo={page.photos[4]}
                  aspectClass="aspect-[3/4]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[4])}
                />
              </div>
              <div className="col-span-2 md:col-span-2">
                <RoyalFrame
                  photo={page.photos[5]}
                  aspectClass="aspect-[3/4]"
                  matClass={matStyle}
                  showPlateLabel
                  onClick={() => inspect(page.photos[5])}
                />
              </div>
            </div>
          </div>
        )}

        {/* 8. ROYAL BACK COVER (4 UNIQUE IMAGES) */}
        {page.layout === 'royal-back-cover' && (
          <div className="flex min-h-[74vh] flex-col items-center justify-center space-y-8 py-6 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#D8C1A0]/70 bg-[#171614] font-editorial text-2xl font-light tracking-[0.2em] text-[#D8C1A0] shadow-[inset_0_0_24px_rgba(216,193,160,0.16)]">
              {ALBUM_CONFIG.monogram}
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-[#D8C1A0]">
                Closing Folio · 20 of 20
              </p>
              <h2 className="mt-4 font-editorial text-5xl font-light tracking-[0.04em] text-[#F7F3ED] md:text-6xl">
                {page.title}
              </h2>
              <p className="mt-3 font-editorial text-2xl font-light italic text-[#F7F3ED]/88">
                {page.subtitle}
              </p>
            </div>

            {/* Heirloom 4-print farewell ribbon */}
            <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
              {page.photos.slice(0, 4).map((p, idx) => (
                <div
                  key={p.id}
                  className={idx % 2 === 0 ? 'md:-rotate-2' : 'md:translate-y-2 md:rotate-2'}
                >
                  <RoyalFrame
                    photo={p}
                    aspectClass="aspect-[3/4]"
                    matClass="bg-[#171614] border-[#D8C1A0]/50"
                    showPlateLabel
                    onClick={() => inspect(p)}
                  />
                </div>
              ))}
            </div>

            <p className="text-xs uppercase tracking-[0.28em] text-[#F7F3ED]/55">{page.quote}</p>

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2.5 border border-[#D8C1A0] px-8 py-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#D8C1A0] transition-colors hover:bg-[#D8C1A0] hover:text-[#10100F] print:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Main Film</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Folio Footer */}
      {page.layout !== 'royal-cover' && page.layout !== 'royal-back-cover' && (
        <footer className="relative z-10 flex items-center justify-between px-9 pb-7 md:px-14 md:pb-9">
          <span className={`font-editorial text-xs italic ${t.muted}`}>
            {ALBUM_CONFIG.monogram} · Heirloom Edition
          </span>
          <span className={`text-[10px] font-medium uppercase tracking-[0.32em] ${t.accent}`}>
            Folio {String(page.pageNumber).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
          </span>
        </footer>
      )}
    </article>
  );
};

export const PrintedAlbumPage: React.FC<PrintedAlbumPageProps> = ({
  allPhotos,
  onBack,
  onInspectPhoto,
}) => {
  const pages = useMemo(() => buildPrintedAlbumPages(allPhotos), [allPhotos]);
  const allAlbumPhotos = useMemo(() => pages.flatMap((p) => p.photos), [pages]);
  const uniqueTotal = useMemo(() => new Set(allAlbumPhotos.map((p) => p.id)).size, [allAlbumPhotos]);

  const [mode, setMode] = useState<'flip' | 'scroll'>('flip');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const touchStartX = useRef<number | null>(null);

  const goPrev = () => setCurrentIdx((i) => Math.max(0, i - 1));
  const goNext = () => setCurrentIdx((i) => Math.min(pages.length - 1, i + 1));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (mode !== 'flip') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, pages.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (mode !== 'flip' || touchStartX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    if (Math.abs(delta) > 60) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const currentPage = pages[currentIdx];

  return (
    <div
      className="min-h-screen bg-[#0D0C0B] text-[#F7F3ED]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-50 border-b border-[#D8C1A0]/18 bg-[#10100F]/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 md:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.24em] text-[#F7F3ED]/85 transition-colors hover:text-[#D8C1A0]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Main Story</span>
          </button>

          <div className="text-center">
            <p className="font-editorial text-lg font-light tracking-[0.06em] md:text-xl">
              {ALBUM_CONFIG.coupleNames} — Royal Album
            </p>
            <p className="text-[9px] uppercase tracking-[0.28em] text-[#D8C1A0]">
              20 Folios · {uniqueTotal} Unique Photographs
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center border border-[#D8C1A0]/30">
              <button
                type="button"
                onClick={() => setMode('flip')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  mode === 'flip' ? 'bg-[#D8C1A0] text-[#10100F]' : 'text-[#F7F3ED]/72 hover:text-[#F7F3ED]'
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span className="hidden sm:inline">Flip Book</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('scroll')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  mode === 'scroll' ? 'bg-[#D8C1A0] text-[#10100F]' : 'text-[#F7F3ED]/72 hover:text-[#F7F3ED]'
                }`}
              >
                <Rows3 className="h-3 w-3" />
                <span className="hidden sm:inline">All 20</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 border border-[#D8C1A0]/30 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#F7F3ED]/80 transition-colors hover:border-[#D8C1A0] hover:text-[#D8C1A0]"
              aria-label="Print or save album as PDF"
            >
              <Printer className="h-3 w-3" />
              <span className="hidden md:inline">Print PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Album Body */}
      <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-8 md:py-12">
        {pages.length === 0 ? (
          <div className="border border-dashed border-[#D8C1A0]/35 py-24 text-center">
            <p className="font-editorial text-3xl font-light">No photographs loaded yet.</p>
          </div>
        ) : mode === 'flip' && currentPage ? (
          <div className="space-y-8">
            <div className="relative">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIdx === 0}
                className="absolute -left-2 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center border border-[#D8C1A0]/35 bg-[#10100F]/85 p-3 text-[#F7F3ED] transition-all hover:border-[#D8C1A0] hover:text-[#D8C1A0] disabled:opacity-25 lg:flex"
                aria-label="Previous folio"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPage.pageNumber}
                  initial={{ opacity: 0, x: 24, scale: 0.99 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -24, scale: 0.99 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  <PageSheet
                    page={currentPage}
                    totalPages={pages.length}
                    allAlbumPhotos={allAlbumPhotos}
                    onInspectPhoto={onInspectPhoto}
                    onBackHome={onBack}
                  />
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={goNext}
                disabled={currentIdx === pages.length - 1}
                className="absolute -right-2 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center border border-[#D8C1A0]/35 bg-[#10100F]/85 p-3 text-[#F7F3ED] transition-all hover:border-[#D8C1A0] hover:text-[#D8C1A0] disabled:opacity-25 lg:flex"
                aria-label="Next folio"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Bottom Page Turn Bar & 01–20 Filmstrip */}
            <div className="space-y-4 print:hidden">
              <div className="flex items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={currentIdx === 0}
                  className="inline-flex items-center gap-2 border border-[#D8C1A0]/35 px-5 py-2 text-[10px] uppercase tracking-[0.22em] text-[#F7F3ED] transition-colors hover:border-[#D8C1A0] hover:text-[#D8C1A0] disabled:opacity-30"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <span className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#D8C1A0]">
                  Folio {String(currentIdx + 1).padStart(2, '0')} / {pages.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={currentIdx === pages.length - 1}
                  className="inline-flex items-center gap-2 border border-[#D8C1A0]/35 px-5 py-2 text-[10px] uppercase tracking-[0.22em] text-[#F7F3ED] transition-colors hover:border-[#D8C1A0] hover:text-[#D8C1A0] disabled:opacity-30"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="no-scrollbar flex items-center justify-start gap-2 overflow-x-auto pb-2 md:justify-center">
                {pages.map((p, idx) => (
                  <button
                    key={p.pageNumber}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 w-8 shrink-0 border text-[10px] font-medium tracking-[0.1em] transition-colors ${
                      idx === currentIdx
                        ? 'border-[#D8C1A0] bg-[#D8C1A0] text-[#10100F]'
                        : 'border-[#D8C1A0]/25 text-[#F7F3ED]/65 hover:border-[#D8C1A0] hover:text-[#F7F3ED]'
                    }`}
                    aria-label={`Jump to folio ${p.pageNumber}`}
                  >
                    {String(p.pageNumber).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12 md:space-y-16">
            {pages.map((page) => (
              <PageSheet
                key={page.pageNumber}
                page={page}
                totalPages={pages.length}
                allAlbumPhotos={allAlbumPhotos}
                onInspectPhoto={onInspectPhoto}
                onBackHome={onBack}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
