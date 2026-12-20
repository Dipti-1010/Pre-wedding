#!/usr/bin/env python3
"""
Premium Pre-Wedding Album — Non-Destructive Image Processing & Manifest Pipeline.

What this script does:
1. Recursively scans `Preewedding/` (or all image folders inside the project root,
   excluding `node_modules`, `dist`, `public`, `src`, `.git`).
2. Strictly NEVER modifies or overwrites any original photograph.
3. Fixes EXIF orientation (`ImageOps.exif_transpose`) so every portrait photo is upright.
4. Detects exact duplicates (SHA-256) and near-duplicates (64-bit perceptual dHash).
5. Computes image luminance, warmth, saturation, contrast, and orientation.
6. Applies subtle, adaptive, film-inspired cinematic color grading tailored per image
   (soft golden highlights, controlled contrast, natural skin tones, balanced shadows,
   subtle grain only for dark evening frames).
7. Generates three separate WebP derivative tiers in `public/`:
     - public/thumbnails/<slug>.webp  (max 640px, fast lazy-loaded grids)
     - public/optimized/<slug>.webp   (max 1600px, editorial spreads & lightbox)
     - public/edited/<slug>.webp      (max 2400px, hero/featured high-resolution)
8. Groups ALL discovered photographs into 8 cohesive editorial chapters.
9. Writes:
     - src/data/photos.generated.json
     - src/data/chapters.generated.json
     - src/data/report.json
     - public/og-image.jpg (Open Graph preview image from the hero photo)

Usage:
    python scripts/process_photos.py
    python scripts/process_photos.py --skip-existing
    python scripts/process_photos.py --fast   (thumbnails + optimized only if testing)
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

try:
    import numpy as np
    from PIL import Image, ImageEnhance, ImageFilter, ImageOps, ImageStat
except ImportError as exc:
    print(
        "\n[ERROR] Missing Python imaging dependencies.\n"
        "Install them with:\n"
        "    pip install pillow numpy\n",
        file=sys.stderr,
    )
    raise SystemExit(1) from exc

# Optional HEIC/HEIF support if installed
try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
except Exception:
    pass

SUPPORTED_EXTS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".heic",
    ".heif",
    ".bmp",
    ".tif",
    ".tiff",
    ".gif",
    ".avif",
}

EXCLUDE_DIRS = {
    "node_modules",
    "dist",
    "build",
    "public",
    "src",
    "scripts",
    ".git",
    ".vite",
    "__pycache__",
}

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT_DIR / "public"
THUMBS_DIR = PUBLIC_DIR / "thumbnails"
OPT_DIR = PUBLIC_DIR / "optimized"
EDITED_DIR = PUBLIC_DIR / "edited"
DATA_DIR = ROOT_DIR / "src" / "data"

# Visually curated anchor frames chosen from inspecting the shoot
HERO_FILENAME = "_KUN9684.JPG"
STORY_FILENAME = "0E3A1895.JPG"
FINAL_FILENAME = "_KUN9930.JPG"

FEATURED_FILENAMES = [
    "_KUN9684.JPG",
    "0E3A1895.JPG",
    "_KUN9790.JPG",
    "0E3A1950.JPG",
    "0E3A1835.JPG",
    "0E3A1785.JPG",
    "0E3A2015.JPG",
    "_KUN9930.JPG",
    "0E3A2035.JPG",
    "0E3A1725.JPG",
    "0E3A1857.JPG",
    "0E3A1916.JPG",
    "0E3A1985.JPG",
    "_KUN9636.JPG",
    "_KUN9757.JPG",
    "_KUN9943.JPG",
]

CHAPTER_DEFINITIONS = [
    {
        "id": "the-beginning",
        "title": "The Beginning",
        "subtitle": "Quiet mornings by still water and the first soft light of day.",
        "layout": "editorial",
        "coverCandidates": ["_KUN9684.JPG", "0E3A1725.JPG", "0E3A1735.JPG"],
    },
    {
        "id": "the-portraits",
        "title": "The Portraits",
        "subtitle": "Graceful stances, quiet glances, and timeless silhouettes framed in stone.",
        "layout": "asymmetric",
        "coverCandidates": ["0E3A1835.JPG", "0E3A1785.JPG", "0E3A1829.JPG"],
    },
    {
        "id": "lost-in-love",
        "title": "Lost in Love",
        "subtitle": "Close-up warmth and unhurried stillness where the world fades softly away.",
        "layout": "triptych",
        "coverCandidates": ["0E3A1857.JPG", "0E3A1841.JPG", "0E3A1862.JPG"],
    },
    {
        "id": "beautiful-details",
        "title": "Beautiful Details",
        "subtitle": "Handwoven textures, sculpted arches, and delicate symmetry.",
        "layout": "editorial",
        "coverCandidates": ["0E3A1895.JPG", "0E3A1910.JPG", "0E3A1891.JPG"],
    },
    {
        "id": "the-candid-moments",
        "title": "The Candid Moments",
        "subtitle": "Painted courtyards, effortless smiles, and frames filled with laughter.",
        "layout": "masonry",
        "coverCandidates": ["0E3A1950.JPG", "0E3A1942.JPG", "0E3A1920.JPG"],
    },
    {
        "id": "together-forever",
        "title": "Together Forever",
        "subtitle": "Grand architectural frames and promises held in quiet harmony.",
        "layout": "cinematic",
        "coverCandidates": ["_KUN9790.JPG", "_KUN9757.JPG", "_KUN9774.JPG"],
    },
    {
        "id": "the-cinematic-frames",
        "title": "The Cinematic Frames",
        "subtitle": "Warm golden light beneath curving evening arches and soft night skies.",
        "layout": "asymmetric",
        "coverCandidates": ["0E3A2015.JPG", "0E3A2035.JPG", "0E3A1985.JPG"],
    },
    {
        "id": "timeless-memories",
        "title": "Timeless Memories",
        "subtitle": "The final glow of evening — gentle embraces made to last a lifetime.",
        "layout": "editorial",
        "coverCandidates": ["_KUN9930.JPG", "_KUN9943.JPG", "_KUN9925.JPG"],
    },
]


def extract_camera_number(name: str) -> tuple[str, int]:
    """Return camera prefix and numeric frame index for natural sequencing."""
    m = re.match(r"^([A-Za-z0-9_]+?)(\d+)\.[A-Za-z0-9]+$", name)
    if m:
        return (m.group(1), int(m.group(2)))
    return (name, 0)


def slugify(text: str) -> str:
    clean = re.sub(r"[^a-zA-Z0-9_-]+", "-", text.strip().lower()).strip("-")
    return clean or "photo"


def compute_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def compute_dhash(img: Image.Image, hash_size: int = 8) -> int:
    """Compute a 64-bit difference hash (dHash) for near-duplicate detection."""
    small = img.convert("L").resize((hash_size + 1, hash_size), Image.Resampling.BILINEAR)
    arr = np.asarray(small, dtype=np.int16)
    diff = arr[:, 1:] > arr[:, :-1]
    bits = 0
    for val in diff.flatten():
        bits = (bits << 1) | (1 if val else 0)
    return bits


def hamming_distance(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def analyze_image(img: Image.Image) -> dict[str, float]:
    """Extract perceptual stats to guide adaptive color grading & categorization."""
    sample = img.copy()
    sample.thumbnail((256, 256), Image.Resampling.BILINEAR)
    rgb = sample.convert("RGB")
    stat = ImageStat.Stat(rgb)
    r_mean, g_mean, b_mean = stat.mean
    r_std, g_std, b_std = stat.stddev

    # Rec. 709 perceived luminance (0..255)
    luminance = 0.2126 * r_mean + 0.7152 * g_mean + 0.0722 * b_mean
    contrast = (r_std + g_std + b_std) / 3.0
    warmth = (r_mean - b_mean) / 255.0

    hsv = rgb.convert("HSV")
    hsv_stat = ImageStat.Stat(hsv)
    saturation = hsv_stat.mean[1] / 255.0

    return {
        "luminance": round(luminance, 2),
        "contrast": round(contrast, 2),
        "warmth": round(warmth, 4),
        "saturation": round(saturation, 4),
        "r_mean": round(r_mean, 2),
        "g_mean": round(g_mean, 2),
        "b_mean": round(b_mean, 2),
    }


def apply_cinematic_grade(img: Image.Image, stats: dict[str, float]) -> tuple[Image.Image, str]:
    """
    Apply subtle, non-destructive, adaptive editorial color grading.
    Never over-saturates, never alters facial features, avoids harsh HDR.
    """
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    lum = stats["luminance"]
    warmth = stats["warmth"]
    sat = stats["saturation"]

    # Choose an adaptive preset based on actual lighting conditions
    if lum < 72:
        preset = "Evening Lantern Glow"
        exposure = 1.06
        gamma = 0.94  # gently open deep shadows
        shadow_lift = 0.018
        highlight_roll = 0.975
        red_shift, green_shift, blue_shift = 1.028, 1.006, 0.972
        contrast_factor = 1.04
        color_factor = 0.96
        add_grain = True
        grain_strength = 0.009
    elif lum > 175:
        preset = "Soft Ivory Daylight"
        exposure = 0.955
        gamma = 1.035  # tame bright misty skies
        shadow_lift = 0.010
        highlight_roll = 0.962
        red_shift, green_shift, blue_shift = 1.022, 1.004, 0.975
        contrast_factor = 1.06
        color_factor = 0.98
        add_grain = False
        grain_strength = 0.0
    elif warmth < -0.02:
        preset = "Warm Editorial Film"
        exposure = 1.01
        gamma = 0.985
        shadow_lift = 0.014
        highlight_roll = 0.972
        red_shift, green_shift, blue_shift = 1.034, 1.008, 0.965
        contrast_factor = 1.05
        color_factor = 0.95
        add_grain = True
        grain_strength = 0.005
    elif sat > 0.34:
        preset = "Restrained Heritage Tone"
        exposure = 1.00
        gamma = 0.995
        shadow_lift = 0.012
        highlight_roll = 0.972
        red_shift, green_shift, blue_shift = 1.020, 1.002, 0.978
        contrast_factor = 1.045
        color_factor = 0.91  # calm overly vivid colors for luxury look
        add_grain = False
        grain_strength = 0.0
    else:
        preset = "Classic Golden Film"
        exposure = 1.015
        gamma = 0.985
        shadow_lift = 0.014
        highlight_roll = 0.974
        red_shift, green_shift, blue_shift = 1.024, 1.005, 0.974
        contrast_factor = 1.05
        color_factor = 0.95
        add_grain = False
        grain_strength = 0.0

    # 1. Exposure + gentle gamma curve
    arr = np.clip(arr * exposure, 0.0, 1.0)
    arr = np.power(arr, gamma)

    # 2. Filmic soft S-curve + lifted shadows + controlled highlights
    arr = shadow_lift + arr * (highlight_roll - shadow_lift)
    # Subtle highlight compression above 0.78
    hi_mask = arr > 0.78
    if np.any(hi_mask):
        arr[hi_mask] = 0.78 + (arr[hi_mask] - 0.78) * 0.86

    # 3. Warm ivory highlights & balanced natural skin tones (channel scaling)
    arr[:, :, 0] *= red_shift
    arr[:, :, 1] *= green_shift
    arr[:, :, 2] *= blue_shift

    # Gently soften harsh neon greens without shifting skin tones
    green_excess = arr[:, :, 1] - np.maximum(arr[:, :, 0], arr[:, :, 2])
    g_mask = green_excess > 0.05
    if np.any(g_mask):
        arr[:, :, 1][g_mask] -= green_excess[g_mask] * 0.14

    # 4. Subtle organic grain only for evening/cool film frames
    if add_grain and grain_strength > 0:
        rng = np.random.default_rng(seed=42)
        noise = rng.normal(0.0, grain_strength, size=(arr.shape[0], arr.shape[1], 1)).astype(
            np.float32
        )
        arr += noise

    arr = np.clip(arr * 255.0, 0, 255).astype(np.uint8)
    graded = Image.fromarray(arr, mode="RGB")

    # 5. Gentle contrast & color refinement via Pillow
    graded = ImageEnhance.Contrast(graded).enhance(contrast_factor)
    graded = ImageEnhance.Color(graded).enhance(color_factor)

    # 6. Delicate editorial sharpening (safe for skin textures)
    graded = graded.filter(ImageFilter.UnsharpMask(radius=1.1, percent=42, threshold=4))

    return graded, preset


def assign_chapter(filename: str, prefix: str, number: int, stats: dict[str, float]) -> str:
    """
    Assign each photograph to one of the 8 cohesive visual chapters based on
    shoot sequence, camera series, and lighting tone.
    """
    if prefix.startswith("0E3A"):
        if number < 1780:
            return "the-beginning"
        if number < 1840:
            return "the-portraits"
        if number < 1880:
            return "lost-in-love"
        if number < 1915:
            return "beautiful-details"
        if number < 1972:
            return "the-candid-moments"
        return "the-cinematic-frames"

    if prefix.startswith("_KUN"):
        if number < 9695:
            return "the-beginning"
        if number < 9810:
            return "together-forever"
        return "timeless-memories"

    # Fallback by lighting for any extra nested-folder photos
    if stats["luminance"] < 80:
        return "the-cinematic-frames"
    if stats["luminance"] > 170:
        return "the-beginning"
    return "timeless-memories"


def build_alt_text(chapter_id: str, orientation: str, index: int) -> str:
    """Descriptive, authentic alt text without inventing personal names or locations."""
    descriptions = {
        "the-beginning": "Pre-wedding photograph by still water in soft morning light",
        "the-portraits": "Editorial pre-wedding portrait framed by carved sandstone arches",
        "lost-in-love": "Intimate romantic pre-wedding moment in natural daylight",
        "beautiful-details": "Pre-wedding composition highlighting traditional attire and delicate architecture",
        "the-candid-moments": "Candid pre-wedding photograph inside a patterned courtyard",
        "together-forever": "Couple portrait before grand heritage architecture under clear skies",
        "the-cinematic-frames": "Evening pre-wedding portrait beneath warm golden fairy lights",
        "timeless-memories": "Romantic night pre-wedding moment glowing in soft lantern light",
    }
    base = descriptions.get(chapter_id, "Pre-wedding editorial photograph")
    return f"{base} ({orientation}, plate {index:03d})"


def scan_images(root: Path) -> list[Path]:
    """Recursively locate every supported image in all project subfolders."""
    found: list[Path] = []
    preewedding_dir = root / "Preewedding"
    if preewedding_dir.is_dir():
        search_roots = [preewedding_dir]
    else:
        search_roots = [root]

    for search_root in search_roots:
        for dirpath, dirnames, filenames in os.walk(search_root):
            dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS]
            for fname in filenames:
                p = Path(dirpath) / fname
                if p.suffix.lower() in SUPPORTED_EXTS:
                    found.append(p)

    # Sort naturally by camera prefix + frame number
    found.sort(key=lambda p: (extract_camera_number(p.name), str(p).lower()))
    return found


def save_resized_webp(img: Image.Image, out_path: Path, max_dim: int, quality: int) -> tuple[int, int]:
    copy = img.copy()
    copy.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    copy.save(out_path, format="WEBP", quality=quality, method=4)
    return copy.size


def process_one(
    idx: int,
    src_path: Path,
    skip_existing: bool,
    fast_mode: bool,
) -> dict[str, Any]:
    rel_path = src_path.relative_to(ROOT_DIR).as_posix()
    stem_slug = slugify(f"{src_path.parent.name}-{src_path.stem}")
    if stem_slug.startswith("preewedding-"):
        stem_slug = stem_slug[len("preewedding-") :]
    thumb_path = THUMBS_DIR / f"{stem_slug}.webp"
    opt_path = OPT_DIR / f"{stem_slug}.webp"
    edited_path = EDITED_DIR / f"{stem_slug}.webp"

    sha = compute_sha256(src_path)

    with Image.open(src_path) as raw:
        oriented = ImageOps.exif_transpose(raw)
        if oriented.mode not in ("RGB", "L"):
            oriented = oriented.convert("RGB")
        orig_w, orig_h = oriented.size
        dhash = compute_dhash(oriented)
        stats = analyze_image(oriented)

        aspect = round(orig_w / orig_h, 4) if orig_h else 1.0
        if aspect > 1.12:
            orientation = "landscape"
        elif aspect < 0.88:
            orientation = "portrait"
        else:
            orientation = "square"

        prefix, number = extract_camera_number(src_path.name)
        chapter_id = assign_chapter(src_path.name, prefix, number, stats)

        should_process = not (
            skip_existing
            and thumb_path.exists()
            and opt_path.exists()
            and (fast_mode or edited_path.exists())
        )

        if should_process:
            graded, preset = apply_cinematic_grade(oriented, stats)
            save_resized_webp(graded, thumb_path, max_dim=640, quality=80)
            save_resized_webp(graded, opt_path, max_dim=1600, quality=84)
            if not fast_mode:
                save_resized_webp(graded, edited_path, max_dim=2400, quality=88)
            else:
                # Copy/reuse optimized path reference in fast mode
                save_resized_webp(graded, edited_path, max_dim=1600, quality=84)
            edit_status = "edited"
        else:
            preset = "Cached Editorial Grade"
            edit_status = "edited-cached"

    return {
        "id": f"plate-{idx:03d}",
        "slug": stem_slug,
        "filename": src_path.name,
        "originalPath": rel_path,
        "chapterId": chapter_id,
        "width": orig_w,
        "height": orig_h,
        "aspectRatio": aspect,
        "orientation": orientation,
        "fileSizeBytes": src_path.stat().st_size,
        "displayOrder": idx,
        "editingStatus": edit_status,
        "editingPreset": preset,
        "thumbnailPath": f"/thumbnails/{thumb_path.name}",
        "optimizedPath": f"/optimized/{opt_path.name}",
        "editedPath": f"/edited/{edited_path.name}",
        "alt": build_alt_text(chapter_id, orientation, idx),
        "isHero": src_path.name.upper() == HERO_FILENAME.upper(),
        "isStory": src_path.name.upper() == STORY_FILENAME.upper(),
        "isFinal": src_path.name.upper() == FINAL_FILENAME.upper(),
        "isFeatured": src_path.name.upper() in {f.upper() for f in FEATURED_FILENAMES},
        "sha256": sha,
        "dhash": f"{dhash:016x}",
        "metrics": stats,
        "isDuplicate": False,
        "duplicateType": None,
        "duplicateOf": None,
    }


def detect_duplicates(records: list[dict[str, Any]]) -> tuple[int, int, list[dict[str, Any]]]:
    """Identify exact duplicates (SHA-256) and near-duplicates (dHash <= 5)."""
    sha_seen: dict[str, str] = {}
    dhash_seen: list[tuple[int, str, str]] = []
    exact_count = 0
    near_count = 0
    pairs: list[dict[str, Any]] = []

    for rec in records:
        sha = rec["sha256"]
        dh = int(rec["dhash"], 16)
        if sha in sha_seen:
            rec["isDuplicate"] = True
            rec["duplicateType"] = "exact"
            rec["duplicateOf"] = sha_seen[sha]
            exact_count += 1
            pairs.append(
                {
                    "type": "exact",
                    "filename": rec["filename"],
                    "duplicateOf": sha_seen[sha],
                    "distance": 0,
                }
            )
            continue

        sha_seen[sha] = rec["filename"]

        # Check near-duplicate within a small perceptual distance
        matched = None
        for prev_dh, prev_name, prev_chap in dhash_seen:
            if prev_chap == rec["chapterId"]:
                dist = hamming_distance(dh, prev_dh)
                if dist <= 5:
                    matched = (prev_name, dist)
                    break

        if matched:
            rec["isDuplicate"] = True
            rec["duplicateType"] = "near"
            rec["duplicateOf"] = matched[0]
            near_count += 1
            pairs.append(
                {
                    "type": "near",
                    "filename": rec["filename"],
                    "duplicateOf": matched[0],
                    "distance": matched[1],
                }
            )
        else:
            dhash_seen.append((dh, rec["filename"], rec["chapterId"]))

    return exact_count, near_count, pairs


def build_chapters(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_chapter: dict[str, list[dict[str, Any]]] = {}
    for rec in records:
        by_chapter.setdefault(rec["chapterId"], []).append(rec)

    chapters: list[dict[str, Any]] = []
    by_filename = {r["filename"].upper(): r for r in records}

    for order, cdef in enumerate(CHAPTER_DEFINITIONS, start=1):
        cid = cdef["id"]
        items = by_chapter.get(cid, [])
        if not items:
            continue

        cover_rec = None
        for cand in cdef["coverCandidates"]:
            found = by_filename.get(cand.upper())
            if found:
                cover_rec = found
                break
        if cover_rec is None:
            cover_rec = items[0]

        chapters.append(
            {
                "id": cid,
                "order": order,
                "title": cdef["title"],
                "subtitle": cdef["subtitle"],
                "layout": cdef["layout"],
                "count": len(items),
                "coverId": cover_rec["id"],
                "coverThumbnail": cover_rec["thumbnailPath"],
                "coverOptimized": cover_rec["optimizedPath"],
                "coverAlt": cover_rec["alt"],
            }
        )

    return chapters


def create_og_image(records: list[dict[str, Any]]) -> None:
    hero = next((r for r in records if r["isHero"]), records[0] if records else None)
    if not hero:
        return
    src = EDITED_DIR / Path(hero["editedPath"]).name
    if not src.exists():
        return
    with Image.open(src) as img:
        og = img.convert("RGB")
        # Crop cleanly to 1200x630
        target_ratio = 1200 / 630
        w, h = og.size
        if w / h > target_ratio:
            new_w = int(h * target_ratio)
            left = (w - new_w) // 2
            og = og.crop((left, 0, left + new_w, h))
        else:
            new_h = int(w / target_ratio)
            top = (h - new_h) // 2
            og = og.crop((0, top, w, top + new_h))
        og = og.resize((1200, 630), Image.Resampling.LANCZOS)
        og.save(PUBLIC_DIR / "og-image.jpg", format="JPEG", quality=86, optimize=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Process pre-wedding photos non-destructively.")
    parser.add_argument("--skip-existing", action="store_true", help="Reuse existing WebP outputs.")
    parser.add_argument("--fast", action="store_true", help="Faster run (1600px max edited tier).")
    parser.add_argument("--workers", type=int, default=min(6, os.cpu_count() or 4))
    args = parser.parse_args()

    t0 = time.time()
    THUMBS_DIR.mkdir(parents=True, exist_ok=True)
    OPT_DIR.mkdir(parents=True, exist_ok=True)
    EDITED_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    print("Scanning project for photographs...")
    images = scan_images(ROOT_DIR)
    total = len(images)
    if total == 0:
        print("[ERROR] No supported image files found.", file=sys.stderr)
        return 1

    print(f"Found {total} original photographs. Originals will NOT be modified.")
    print(f"Generating thumbnails, optimized, and color-graded WebP derivatives ({args.workers} workers)...")

    results: list[dict[str, Any]] = []
    done = 0
    errors: list[str] = []

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {
            pool.submit(process_one, idx, path, args.skip_existing, args.fast): path
            for idx, path in enumerate(images, start=1)
        }
        for future in as_completed(futures):
            path = futures[future]
            try:
                rec = future.result()
                results.append(rec)
            except Exception as exc:
                errors.append(f"{path.name}: {exc}")
            done += 1
            if done % 20 == 0 or done == total:
                pct = (done / total) * 100
                print(f"  Progress: {done}/{total} ({pct:.0f}%)")

    results.sort(key=lambda r: r["displayOrder"])
    exact_dups, near_dups, dup_pairs = detect_duplicates(results)
    chapters = build_chapters(results)
    create_og_image(results)

    # Remove internal hash fields from shipped frontend manifest to keep JSON lean
    clean_records = []
    for r in results:
        clean = {k: v for k, v in r.items() if k not in ("sha256", "dhash")}
        clean_records.append(clean)

    # Verify every generated path actually exists on disk
    broken_paths = 0
    for r in clean_records:
        for key in ("thumbnailPath", "optimizedPath", "editedPath"):
            p = PUBLIC_DIR / r[key].lstrip("/")
            if not p.exists():
                broken_paths += 1

    elapsed = round(time.time() - t0, 1)
    report = {
        "totalDiscovered": total,
        "totalIncluded": len(clean_records),
        "exactDuplicates": exact_dups,
        "nearDuplicates": near_dups,
        "totalDuplicates": exact_dups + near_dups,
        "editedDerivativesGenerated": len(clean_records) * 3,
        "chapterCount": len(chapters),
        "brokenPaths": broken_paths,
        "errors": errors,
        "processingSeconds": elapsed,
        "duplicatePairs": dup_pairs[:100],
    }

    (DATA_DIR / "photos.generated.json").write_text(
        json.dumps(clean_records, indent=2), encoding="utf-8"
    )
    (DATA_DIR / "chapters.generated.json").write_text(
        json.dumps(chapters, indent=2), encoding="utf-8"
    )
    (DATA_DIR / "report.json").write_text(
        json.dumps(report, indent=2), encoding="utf-8"
    )

    print("\n=== Pre-Wedding Album Processing Report ===")
    print(f"  Total images discovered      : {report['totalDiscovered']}")
    print(f"  Total images included        : {report['totalIncluded']}")
    print(f"  Exact duplicates detected    : {report['exactDuplicates']}")
    print(f"  Near-duplicates detected     : {report['nearDuplicates']}")
    print(f"  Edited WebP derivatives      : {report['editedDerivativesGenerated']}")
    print(f"  Album chapters created       : {report['chapterCount']}")
    print(f"  Broken image paths           : {report['brokenPaths']}")
    print(f"  Processing errors            : {len(errors)}")
    print(f"  Elapsed time                 : {elapsed}s")
    print("===========================================")
    print("Manifest written to src/data/photos.generated.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
