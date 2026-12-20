import type { PhotoRecord } from '../types/album';

export type RoyalLayoutType =
  | 'royal-cover'
  | 'palace-arch-quartet'
  | 'heirloom-overlap-spread'
  | 'cinematic-panorama-trio'
  | 'royal-symmetry-five'
  | 'editorial-ribbon-four'
  | 'jewel-mosaic-six'
  | 'royal-back-cover';

export interface PrintedAlbumPageDef {
  pageNumber: number;
  chapterTag: string;
  title: string;
  subtitle: string;
  quote: string;
  theme: 'ivory' | 'parchment' | 'charcoal' | 'obsidian';
  layout: RoyalLayoutType;
  photos: PhotoRecord[];
}

/**
 * Picks strictly UNIQUE photographs across the entire 20-page royal album.
 * Prioritizes preferred anchor filenames first, then samples evenly across
 * remaining non-duplicate images so every single page feels rich & fresh.
 */
function createUniquePicker(allPhotos: PhotoRecord[]) {
  const usedIds = new Set<string>();
  const byName = new Map(allPhotos.map((p) => [p.filename.toUpperCase(), p]));

  return function pick(
    preferredNames: string[],
    targetCount: number,
    chapterHint?: string
  ): PhotoRecord[] {
    const picked: PhotoRecord[] = [];

    for (const name of preferredNames) {
      if (picked.length >= targetCount) break;
      const found = byName.get(name.toUpperCase());
      if (found && !usedIds.has(found.id)) {
        picked.push(found);
        usedIds.add(found.id);
      }
    }

    if (picked.length < targetCount) {
      // First pass: non-duplicates matching optional chapter hint
      let pool = allPhotos.filter(
        (p) =>
          !usedIds.has(p.id) &&
          !p.isDuplicate &&
          (!chapterHint || p.chapterId === chapterHint)
      );

      if (pool.length < targetCount - picked.length) {
        pool = allPhotos.filter((p) => !usedIds.has(p.id) && !p.isDuplicate);
      }

      if (pool.length < targetCount - picked.length) {
        pool = allPhotos.filter((p) => !usedIds.has(p.id));
      }

      // Take well-spaced picks inside the pool for visual variety
      let step = Math.max(1, Math.floor(pool.length / Math.max(1, targetCount - picked.length)));
      let idx = 0;
      let guard = 0;
      while (picked.length < targetCount && guard < pool.length * 2) {
        guard += 1;
        const cand = pool[idx % pool.length];
        if (cand && !usedIds.has(cand.id)) {
          picked.push(cand);
          usedIds.add(cand.id);
        }
        idx += step;
        if (idx >= pool.length) {
          step = 1;
          idx = 0;
        }
      }
    }

    return picked;
  };
}

/**
 * Generates a 20-page Royal Pre-Wedding Printed Album.
 * Every single page contains AT LEAST 4 (4, 5, or 6) strictly UNIQUE images —
 * zero repeated photographs across the entire 20-page edition!
 */
export function buildPrintedAlbumPages(allPhotos: PhotoRecord[]): PrintedAlbumPageDef[] {
  if (allPhotos.length === 0) return [];
  const pick = createUniquePicker(allPhotos);

  return [
    {
      pageNumber: 1,
      chapterTag: 'Royal Front Cover',
      title: 'Mukesh & Dipti',
      subtitle: 'A Collector’s Pre-Wedding Heirloom Edition',
      quote: 'Twenty Folios · Hand-Curated with Timeless Warmth',
      theme: 'obsidian',
      layout: 'royal-cover',
      photos: pick(['_KUN9684.JPG', '0E3A1725.JPG', '0E3A1895.JPG', '_KUN9930.JPG'], 4),
    },
    {
      pageNumber: 2,
      chapterTag: 'Prelude · Still Waters',
      title: 'First Light Together',
      subtitle: 'Where calm reflections met quiet anticipation.',
      quote: '“In the softness of morning, everything felt meant to be.”',
      theme: 'ivory',
      layout: 'palace-arch-quartet',
      photos: pick(['_KUN9636.JPG', '0E3A1721.JPG', '0E3A1735.JPG', '0E3A1747.JPG'], 4, 'the-beginning'),
    },
    {
      pageNumber: 3,
      chapterTag: 'Folio II · Morning Grace',
      title: 'Whispered Beginnings',
      subtitle: 'Four unhurried frames from the opening hours of the day.',
      quote: 'Gentle steps beside the balustrade, lit in ivory daylight.',
      theme: 'parchment',
      layout: 'heirloom-overlap-spread',
      photos: pick(['0E3A1723.JPG', '0E3A1730.JPG', '0E3A1740.JPG', '0E3A1749.JPG'], 4, 'the-beginning'),
    },
    {
      pageNumber: 4,
      chapterTag: 'Folio III · Horizon',
      title: 'Calm Beyond Measure',
      subtitle: 'Wide cinematic perspectives paired with intimate smiles.',
      quote: 'Two silhouettes resting easily in the same stillness.',
      theme: 'charcoal',
      layout: 'cinematic-panorama-trio',
      photos: pick(['_KUN9637.JPG', '0E3A1729.JPG', '0E3A1736.JPG', '0E3A1752.JPG'], 4, 'the-beginning'),
    },
    {
      pageNumber: 5,
      chapterTag: 'Folio IV · Heritage Stone',
      title: 'Carved in Elegance',
      subtitle: 'Sculpted archways and natural poised symmetry.',
      quote: '“Grace lives in the quiet pause between two glances.”',
      theme: 'ivory',
      layout: 'royal-symmetry-five',
      photos: pick(['0E3A1835.JPG', '0E3A1785.JPG', '0E3A1789.JPG', '0E3A1799.JPG', '0E3A1806.JPG'], 5, 'the-portraits'),
    },
    {
      pageNumber: 6,
      chapterTag: 'Folio V · Portraits',
      title: 'Classic Composure',
      subtitle: 'Warm tonal harmony and refined natural portraiture.',
      quote: 'Every expression preserved honestly without haste.',
      theme: 'obsidian',
      layout: 'editorial-ribbon-four',
      photos: pick(['0E3A1814.JPG', '0E3A1820.JPG', '0E3A1824.JPG', '0E3A1829.JPG'], 4, 'the-portraits'),
    },
    {
      pageNumber: 7,
      chapterTag: 'Folio VI · Poetic Lines',
      title: 'Light & Shadow',
      subtitle: 'Six frames woven like a royal contact sheet of emotion.',
      quote: 'Delicate contrast honoring skin, fabric, and daylight.',
      theme: 'parchment',
      layout: 'jewel-mosaic-six',
      photos: pick(['0E3A1758.JPG', '0E3A1762.JPG', '0E3A1764.JPG', '0E3A1767.JPG', '0E3A1772.JPG', '0E3A1774.JPG'], 6, 'the-beginning'),
    },
    {
      pageNumber: 8,
      chapterTag: 'Folio VII · Devotion',
      title: 'Lost in Each Other',
      subtitle: 'Close-up warmth where the surrounding world softly fades.',
      quote: '“Home is never a place; it is the hand you reach for.”',
      theme: 'charcoal',
      layout: 'palace-arch-quartet',
      photos: pick(['0E3A1857.JPG', '0E3A1841.JPG', '0E3A1847.JPG', '0E3A1850.JPG'], 4, 'lost-in-love'),
    },
    {
      pageNumber: 9,
      chapterTag: 'Folio VIII · Quiet Joy',
      title: 'Soft Laughter',
      subtitle: 'Four candid frames glowing with effortless affection.',
      quote: 'Unscripted warmth captured mid-smile.',
      theme: 'ivory',
      layout: 'heirloom-overlap-spread',
      photos: pick(['0E3A1853.JPG', '0E3A1865.JPG', '0E3A1869.JPG', '0E3A1873.JPG'], 4, 'lost-in-love'),
    },
    {
      pageNumber: 10,
      chapterTag: 'Folio IX · Royal Arches',
      title: 'Through the Courtyard',
      subtitle: 'Architectural symmetry embracing a timeless hand-in-hand promise.',
      quote: '“Walk slowly with me; every arch feels like a blessing.”',
      theme: 'obsidian',
      layout: 'cinematic-panorama-trio',
      photos: pick(['_KUN9757.JPG', '0E3A1881.JPG', '0E3A1885.JPG', '0E3A1891.JPG'], 4, 'beautiful-details'),
    },
    {
      pageNumber: 11,
      chapterTag: 'Folio X · Fine Craft',
      title: 'Woven Details',
      subtitle: 'Embroidery, stone motifs, and balanced royal proportions.',
      quote: 'Artisanal textures brought gently into focus.',
      theme: 'parchment',
      layout: 'royal-symmetry-five',
      photos: pick(['0E3A1896.JPG', '0E3A1899.JPG', '0E3A1901.JPG', '0E3A1907.JPG', '0E3A1910.JPG'], 5, 'beautiful-details'),
    },
    {
      pageNumber: 12,
      chapterTag: 'Folio XI · Vivid Heritage',
      title: 'Painted Courtyards',
      subtitle: 'A celebratory spread of lotus murals and joyful color.',
      quote: 'Rich tones balanced with restrained editorial grading.',
      theme: 'ivory',
      layout: 'editorial-ribbon-four',
      photos: pick(['0E3A1950.JPG', '0E3A1916.JPG', '0E3A1922.JPG', '0E3A1930.JPG'], 4, 'the-candid-moments'),
    },
    {
      pageNumber: 13,
      chapterTag: 'Folio XII · Candids',
      title: 'Unfiltered Happiness',
      subtitle: 'Six lively frames celebrating laughter and togetherness.',
      quote: 'Pure joy, unposed and beautifully alive.',
      theme: 'charcoal',
      layout: 'jewel-mosaic-six',
      photos: pick(['0E3A1935.JPG', '0E3A1940.JPG', '0E3A1942.JPG', '0E3A1944.JPG', '0E3A1953.JPG', '0E3A1957.JPG'], 6, 'the-candid-moments'),
    },
    {
      pageNumber: 14,
      chapterTag: 'Folio XIII · Grandeur',
      title: 'Before the Palace Gate',
      subtitle: 'Monumental framing celebrating strength and tenderness.',
      quote: '“Two stories standing gracefully side by side.”',
      theme: 'obsidian',
      layout: 'palace-arch-quartet',
      photos: pick(['_KUN9790.JPG', '_KUN9758.JPG', '_KUN9774.JPG', '_KUN9776.JPG'], 4, 'together-forever'),
    },
    {
      pageNumber: 15,
      chapterTag: 'Folio XIV · Serenity',
      title: 'Clear Afternoon Skies',
      subtitle: 'Balanced pastel stone and quiet closeness.',
      quote: 'Classic, airy compositions crafted for print.',
      theme: 'parchment',
      layout: 'heirloom-overlap-spread',
      photos: pick(['_KUN9778.JPG', '_KUN9781.JPG', '_KUN9789.JPG', '_KUN9801.JPG'], 4, 'together-forever'),
    },
    {
      pageNumber: 16,
      chapterTag: 'Folio XV · Dusk Arrives',
      title: 'Golden Twilight',
      subtitle: 'Soft evening shadows giving way to warm golden light.',
      quote: 'When daylight dims, the glow between you shines brighter.',
      theme: 'charcoal',
      layout: 'cinematic-panorama-trio',
      photos: pick(['0E3A1985.JPG', '0E3A1972.JPG', '0E3A1981.JPG', '0E3A1987.JPG'], 4, 'the-cinematic-frames'),
    },
    {
      pageNumber: 17,
      chapterTag: 'Folio XVI · Enchantment',
      title: 'Canopy of Stars',
      subtitle: 'Evening portraits embraced by curving arches of warm light.',
      quote: '“Every tiny light echoed the warmth of the moment.”',
      theme: 'obsidian',
      layout: 'royal-symmetry-five',
      photos: pick(['_KUN9943.JPG', '0E3A2015.JPG', '0E3A2011.JPG', '0E3A2014.JPG', '0E3A2017.JPG'], 5, 'the-cinematic-frames'),
    },
    {
      pageNumber: 18,
      chapterTag: 'Folio XVII · Midnight Spark',
      title: 'Golden Reflections',
      subtitle: 'Six glowing frames from the most cinematic hour of the night.',
      quote: 'Rich shadow, luminous highlights, timeless romance.',
      theme: 'charcoal',
      layout: 'jewel-mosaic-six',
      photos: pick(['0E3A2021.JPG', '0E3A2025.JPG', '0E3A2030.JPG', '0E3A2035.JPG', '0E3A2038.JPG', '0E3A2043.JPG'], 6, 'the-cinematic-frames'),
    },
    {
      pageNumber: 19,
      chapterTag: 'Folio XVIII · Intimacy',
      title: 'A Toast to Forever',
      subtitle: 'Four final embraces captured in radiant golden bokeh.',
      quote: '“Here is to every sunrise and starlight still waiting for us.”',
      theme: 'obsidian',
      layout: 'editorial-ribbon-four',
      photos: pick(['_KUN9926.JPG', '_KUN9935.JPG', '_KUN9937.JPG', '_KUN9946.JPG'], 4, 'timeless-memories'),
    },
    {
      pageNumber: 20,
      chapterTag: 'Royal Back Cover',
      title: 'Mukesh & Dipti',
      subtitle: 'And This Is Only The Beginning.',
      quote: 'Preserved forever across twenty bespoke folios.',
      theme: 'obsidian',
      layout: 'royal-back-cover',
      photos: pick(['_KUN9947.JPG', '_KUN9925.JPG', '_KUN9932.JPG', '_KUN9928.JPG'], 4, 'timeless-memories'),
    },
  ];
}
