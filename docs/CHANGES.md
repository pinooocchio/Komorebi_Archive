# Cleanup Changes Log

This document summarizes the structural reorganization, module splits, dead-code removal, and bug fixes completed during Stage 1 on the `cleanup` branch. Runtime features and visual behavior were preserved throughout.

---

## 1. Separated & Reorganized Directories

| Before | After | Reason |
| --- | --- | --- |
| *(did not exist)* | `shared/wallpaper-constants.js` | Centralized duplicated constants (`DEFAULT_BASE_PATH`, `WALLPAPER_PUBLIC_ROOT`, `HERO_WALLPAPER_PATH`, `IMAGE_EXTENSIONS`, `FEATURED_NAME_PATTERN`) in one place for Vite config, scripts, and runtime code. |
| `src/utils/wallpaper.js` + `scripts/generate-wallpaper-manifest.mjs` | `shared/wallpaper-metadata.js` | Consolidated duplicated `titleFromFileName`, `isImageFile`, and `isFeaturedWallpaper` helpers so build scripts and app code share identical logic. |
| `src/utils/wallpaper.js` | `src/utils/public-path.js` | Split URL resolution (`normalizeBasePath`, `encodePublicSegments`, `resolvePublicPath`) into its own focused module. |
| `src/hooks/useWallpaperLibrary.js` (mixed logic) | `src/utils/wallpaper-library.js` + `src/hooks/useWallpaperLibrary.js` | Extracted pure manifest normalization and featured wallpaper selection into `src/utils/wallpaper-library.js`, keeping `useWallpaperLibrary.js` as a thin memoized React hook. |
| `scripts/generate-wallpaper-manifest.mjs` (monolithic) | `scripts/generate-wallpaper-manifest.mjs` + `scripts/lib/manifest-generator.mjs` | Separated CLI entrypoint from recursive filesystem traversal, sorting, and manifest serialization so the generator can be unit-tested. |
| `src/data/wallpaperManifest.json` | `src/data/wallpaper-manifest.json` | Standardized non-component filename to `kebab-case` and regenerated from disk (`18` -> `39` entries). |
| *(did not exist)* | `src/hooks/useEscapeKey.js` | Extracted reusable Escape-key listener hook for modal accessibility. |
| `src/assets/` | *(removed)* | Removed empty unused directory inside `src/`. |
| *(did not exist)* | `tests/` | Added unit and manifest-sync tests using Node's built-in `node:test` runner (`npm test`). |
| *(did not exist)* | `docs/` | Added `ARCHITECTURE.md`, `FLAWS.md`, and `CHANGES.md` to separate documentation cleanly from root and source code. |
| *(did not exist)* | `.env.example` | Documented `VITE_BASE_PATH` and updated `.gitignore` to exclude `.env` and `.env*.local`. |

---

## 2. Flaws Fixed

### Manifest & Build Pipeline
- **Fixed ID collision bug (`scripts/lib/manifest-generator.mjs`, `shared/wallpaper-metadata.js`):** Preserved file extensions in `id` (`wallpapers/sakura/00035.jpg` vs `wallpapers/sakura/00035.png`) instead of stripping extensions.
- **Fixed stale committed manifest (`src/data/wallpaper-manifest.json`, `package.json`):** Regenerated the manifest to include all 39 wallpapers under `public/wallpapers/` and wired `"prebuild": "npm run generate:wallpapers"` so builds always stay up to date.
- **Fixed non-deterministic directory ordering (`scripts/lib/manifest-generator.mjs`):** Sorted directory entries and final manifest records deterministically across OSes.
- **Fixed configurable base path (`vite.config.js`, `.env.example`):** Replaced hardcoded `base: '/Komorebi_Archive/'` with `VITE_BASE_PATH || DEFAULT_BASE_PATH` while keeping `/Komorebi_Archive/` as default.

### Runtime Safety, URL Handling & Styling
- **Fixed dropped Tailwind opacity utilities (`src/components/Hero.jsx`, `src/components/WallpaperCard.jsx`):** Converted invalid Tailwind v3 scale suffixes (`bg-white/6`, `border-white/8`, `border-white/12`, `text-[#f1d7d8]/82`) to valid arbitrary opacity classes (`bg-white/[0.06]`, `border-white/[0.08]`, `border-white/[0.12]`, `text-[#f1d7d8]/[0.82]`).
- **Fixed special-character URLs (`src/components/Hero.jsx`, `src/utils/public-path.js`):** Quoted `url("${wallpaper.src}")` and URI-encoded path segments idempotently so filenames with spaces/parentheses (e.g. `00004 (1).jpg`) work reliably.
- **Fixed `resolvePublicPath` & `titleFromFileName` edge cases (`src/utils/public-path.js`, `shared/wallpaper-metadata.js`):** Guarded against missing/non-string inputs, extensionless/dotfile names in `isImageFile()`, double base-path prefixing, and undefined `import.meta.env` outside Vite.
- **Fixed dark theme `color-scheme` (`src/styles/index.css`):** Changed `:root { color-scheme: light; }` to `color-scheme: dark;` and honored `@media (prefers-reduced-motion: reduce)` for petal animations.
- **Added image load error fallback (`src/components/WallpaperCard.jsx`):** Added `onError` state to render the gradient fallback if an image fails to load.

### Accessibility
- **Fixed modal accessibility & download safety (`src/components/WallpaperModal.jsx`):** Added `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, Escape-key dismissal (`useEscapeKey`), body scroll lock, explicit `type="button"`, `download={wallpaper.fileName || true}`, and disabled fallback when `wallpaper.src` is absent.
- **Fixed card & decorative element accessibility (`src/components/WallpaperCard.jsx`, `src/components/FloatingPetals.jsx`):** Added per-item `aria-label` and `type="button"` on card buttons, and `aria-hidden="true"` on floating petals.

### Dead Code & Unused Assets Removed
- Removed unused `ensureManifestBase()` and `readFile` import from `scripts/generate-wallpaper-manifest.mjs`.
- Removed unused `favorites`, `favoriteCount`, `toggleFavorite`, `isFavorite` localStorage plumbing (which also lacked `Array.isArray` and `localStorage.setItem` `try/catch` guards) and unused `favoritesCount` prop across `useWallpaperLibrary.js`, `HomePage.jsx`, and `Hero.jsx`.
- Removed unused `Cormorant Garamond` font request from `index.html`.
- Removed unused CSS classes (`.text-balance`, `.washi-texture`, `.grain`, `.hide-scrollbar`) from `src/styles/index.css`.
- Removed unused Tailwind theme keys (`mist`, `lantern`, `shadow.glow`, `drift`, `pulseGlow`) from `tailwind.config.js`.
- Removed leftover AI chat prompt artifact from `README.md`.
