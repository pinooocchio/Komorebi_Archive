# Cleanup & Overhaul Changes Log

## Phase 1: Cleanup & Structural Refactor (`cleanup` branch, merged into `main`)
- Centralized constants and pure metadata helpers into `shared/wallpaper-constants.js` and `shared/wallpaper-metadata.js`.
- Split monolithic manifest generation into `scripts/generate-wallpaper-manifest.mjs` and `scripts/lib/manifest-generator.mjs`, fixing extensionless stem ID collisions (`00035.jpg` vs `00035.png`), non-deterministic `readdir()` ordering, and stale manifest data (`18` -> `39` entries).
- Split URL resolution and library logic into `src/utils/public-path.js` and `src/utils/wallpaper-library.js`, added `.env.example` (`VITE_BASE_PATH`), and added automated tests under `tests/` (`npm test`).
- Fixed Tailwind opacity classes, `url(...)` quoting/URI segment encoding (`00004 (1).jpg`), modal accessibility, and removed dead code/fonts/CSS/empty `src/assets/`.

## Phase 2: Full UI, Theme & Media Pipeline Overhaul (`main`)
Inspired by the reference gallery study in [REFERENCE_NOTES.md](file:///f:/Komorebi_Archive/docs/REFERENCE_NOTES.md) while retaining Komorebi Archive's identity and modular React/Vite architecture:

- **Obsidian + Sakura Studio Theme:** Replaced the maroon full-bleed hero layout, floating petals overlay (`FloatingPetals.jsx` removed), and mismatched light modal with a cohesive dark obsidian canvas (`#0d0c12`), `Manrope` + `Plus Jakarta Sans` typography, soft sakura-blossom accents (`#f3b6cc`), top `Header`, editorial `Hero` with collection stats & compact Featured Scene card, framed library container, and `Footer` (plus `public/favicon.svg`).
- **Automated WebP Previews & Rich Metadata (`scripts/lib/media-analyzer.mjs`):** Added `sharp` devDependency (with optional `ffmpeg`/`ffprobe` support for video files) to generate `520×325` WebP grid thumbnails under `public/previews/` (reducing initial gallery payload from 147.81 MB to ~727 KB), extract resolution/format/bytes/FPS, detect animated GIFs/videos (`live` vs `still`), and tag up to 3 dominant mood colors via HSV bucketing.
- **Interactive Filtering, Sorting & Pagination (`LibraryToolbar.jsx`, `WallpaperGrid.jsx`):** Added collection tabs (`All scenes`, folder collections, `Saved`), instant search (`/` hotkey), `All / Still / Live` filter pills with scoped counts, sort selector, 9 mood color swatches, `Clear filters`, `4`-column landscape (`16:10`) CSS Grid, and `24`-item batch `Load more` pagination.
- **Favorites & Studio Lightbox Modal (`favorites-storage.js`, `WallpaperCard.jsx`, `WallpaperModal.jsx`):** Implemented guarded `localStorage` favorites with card/modal save toggles and a `Saved` view, uncropped `object-contain` modal image preview, `<video controls autoPlay loop playsInline>` live video playback, `←`/`→` item navigation, clickable color filter tags, and direct original downloads.
- **Automated Tests (`tests/`):** Expanded unit and integration tests covering HSV color classification, `sharp` WebP preview creation, live video/GIF classification, filtering, sorting, and guarded `localStorage` persistence.
