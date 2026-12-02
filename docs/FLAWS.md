# Codebase Flaws Audit

This audit covers all source files, configuration, scripts, static assets, and documentation inspected before restructuring. Findings are grouped by severity with file locations and concrete fixes.

---

## Critical

No hardcoded secrets, API keys, credentials, injection vulnerabilities, or authentication flaws were found during the audit of `src/`, `scripts/`, `index.html`, `vite.config.js`, `.github/workflows/deploy.yml`, and `.gitignore`.

*(Note: `.gitignore` currently lacks `.env` ignore rules, which is tracked under Medium below as a preventive hygiene issue.)*

---

## High

### 1. Duplicate Wallpaper IDs for Same-Stem Files
- **Files:** `scripts/generate-wallpaper-manifest.mjs` (line 59), `src/components/WallpaperGrid.jsx` (line 10)
- **Problem:** `id` is built as `relativePath.replace(/\.[^.]+$/, '').toLowerCase()`. Because `public/wallpapers/sakura/` contains both `00035.jpg` and `00035.png`, both entries receive `id: "wallpapers/sakura/00035"`, causing duplicate React `key` collisions in `WallpaperGrid`.
- **Fix:** Preserve the file extension in generated IDs (`relativePath.toLowerCase()`), ensuring every file path maps to a unique `id`.

### 2. Committed Wallpaper Manifest Is Severely Stale
- **Files:** `src/data/wallpaperManifest.json`, `public/wallpapers/sakura/`, `package.json`
- **Problem:** `public/wallpapers/` contains **39** images, while `src/data/wallpaperManifest.json` only lists **18** entries (21 images added in later commits were never regenerated into the repo). Running `npm run dev` or `npm run build` locally omits over half the gallery unless `npm run generate:wallpapers` is run manually first.
- **Fix:** Regenerate the manifest so all 39 assets are indexed, and run manifest generation automatically before `build` (`prebuild`) so local builds never ship stale data.

### 3. Non-Deterministic Manifest Ordering Across Operating Systems
- **File:** `scripts/generate-wallpaper-manifest.mjs` (lines 28–69)
- **Problem:** `collectImages()` relies on raw `readdir()` filesystem order without sorting. NTFS (Windows) and ext4 (Ubuntu GitHub Actions runner) return directory entries in different orders, producing inconsistent gallery ordering between local development and production deployment.
- **Fix:** Sort directory entries deterministically (lexicographically by entry name / POSIX path) before processing.

### 4. Silently Dropped Tailwind Opacity Utility Classes
- **Files:** `src/components/Hero.jsx` (lines 25, 43), `src/components/WallpaperCard.jsx` (line 9)
- **Problem:** `bg-white/6`, `border-white/8`, `border-white/12`, and `text-[#f1d7d8]/82` use opacity values (`6`, `8`, `12`, `82`) that do not exist in Tailwind CSS v3's default opacity scale (multiples of 5). Verified in compiled `dist/assets/*.css`: Tailwind silently omits all four classes, leaving cards without borders/translucent fill and the hero subtitle falling back to `body` color.
- **Fix:** Use Tailwind v3 arbitrary opacity syntax (`bg-white/[0.06]`, `border-white/[0.08]`, `border-white/[0.12]`, `text-[#f1d7d8]/[0.82]`).

### 5. Unquoted CSS `url(...)` and Unencoded Public Paths Break Special Filenames
- **Files:** `src/components/Hero.jsx` (line 6), `src/utils/wallpaper.js` (lines 4–18)
- **Problem:** `Hero.jsx` builds `url(${wallpaper.src})` without quotes, and `resolvePublicPath()` does not URI-encode path segments. Filenames containing spaces or parentheses (such as `public/wallpapers/sakura/00004 (1).jpg`) produce invalid unquoted CSS `url(...)` values.
- **Fix:** Quote `url("${wallpaper.src}")` in `Hero.jsx` and encode each path segment (`encodeURIComponent`) in `resolvePublicPath()` while preserving path separators and external URLs.

### 6. Missing Runtime Guards and Error Handling
- **Files:** `src/hooks/useWallpaperLibrary.js` (lines 7–18, 20–33, 53–55), `src/utils/wallpaper.js` (lines 4–27)
- **Problem:**
  - `readFavorites()` calls `JSON.parse(stored)` without checking `Array.isArray(parsed)`; valid non-array JSON (e.g. `"{}"`, `"null"`) throws `TypeError` on `favorites.includes()` / `favorites.length`.
  - `useEffect` calls `window.localStorage.setItem()` without `try/catch` or `typeof window` guard, throwing uncaught `DOMException` in private/quota-full/restricted environments.
  - `titleFromFileName(fileName)` and `normalizeWallpaper(item)` crash if `fileName` is `undefined` or `null`.
  - `resolvePublicPath()` accesses `import.meta.env.BASE_URL` directly without optional chaining (`import.meta?.env?.BASE_URL`), throwing when imported outside Vite (e.g. Node tests).
- **Fix:** Guard `titleFromFileName` and `normalizeWallpaper` against missing strings, safely fall back when `import.meta.env` is undefined, and remove the dead unguarded `localStorage` favorites state (or guard both reads and writes cleanly).

### 7. Modal Accessibility Defects and Unsafe Empty-Src Download Link
- **File:** `src/components/WallpaperModal.jsx` (lines 3–61)
- **Problem:**
  - Modal lacks `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape`-key dismissal, and body scroll locking.
  - Close button lacks `type="button"`.
  - `<a href={wallpaper.src || '#'} download>` triggers an HTML page download if `src` is empty and omits an explicit filename (`download={wallpaper.fileName || true}`).
- **Fix:** Add `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `useEscapeKey` dismissal, scroll lock while open, `type="button"`, and render/disable download safely only when `wallpaper.src` is present.

### 8. No Automated Tests or Test Script
- **Files:** `package.json`, repository root
- **Problem:** Zero unit or integration tests exist for path resolution, manifest generation, metadata formatting, or featured wallpaper selection, and `package.json` has no `test` script.
- **Fix:** Add a `tests/` directory using Node's built-in `node:test` runner and add `"test": "node --test tests/*.test.mjs"` to `package.json`.

---

## Medium

### 9. Dead Code, Unused Props, Unused Assets, and Unused Font/CSS Tokens
- **Files:**
  - `scripts/generate-wallpaper-manifest.mjs` (lines 1, 18–26): `ensureManifestBase()` and `readFile` import are never called.
  - `src/hooks/useWallpaperLibrary.js` (lines 5–18, 50–76), `src/pages/HomePage.jsx` (lines 8, 15), `src/components/Hero.jsx` (line 3): `favorites`, `favoriteCount`, `toggleFavorite`, `isFavorite`, and `favoritesCount` prop are completely unused in UI.
  - `src/utils/wallpaper.js` (lines 1, 2, 29–31): `IMAGE_EXTENSIONS`, `WALLPAPER_PUBLIC_ROOT`, and `isImageFile()` are never imported anywhere in `src/`.
  - `index.html` (line 10): Loads `Cormorant Garamond` from Google Fonts even though nothing uses it.
  - `src/styles/index.css` (lines 29–40, 46–53): `.text-balance`, `.washi-texture`, `.grain`, and `.hide-scrollbar` are never used.
  - `tailwind.config.js` (lines 20–21, 29, 35–42, 50–51): `colors.mist`, `colors.lantern`, `boxShadow.glow`, `keyframes.drift`, `keyframes.pulseGlow`, `animation.drift`, and `animation.pulseGlow` are never used.
  - `src/assets/`: Empty unused folder inside `src/`.
- **Fix:** Remove all dead functions, unused state/props, unused font requests, unused CSS classes/theme tokens, and the empty `src/assets/` folder; move `IMAGE_EXTENSIONS`, `WALLPAPER_PUBLIC_ROOT`, and `isImageFile()` into a shared module actively consumed by the manifest generator.

### 10. Duplicated Logic and Scattered Constants
- **Files:** `scripts/generate-wallpaper-manifest.mjs` (lines 8, 10–16, 56, 64), `src/utils/wallpaper.js` (lines 1–2, 20–27), `src/hooks/useWallpaperLibrary.js` (lines 38, 40), `vite.config.js` (line 5)
- **Problem:**
  - `IMAGE_EXTENSIONS` and `titleFromFileName()` are duplicated between `scripts/generate-wallpaper-manifest.mjs` and `src/utils/wallpaper.js` (with mismatched whitespace normalization: `src/utils/wallpaper.js` collapses `\s+` while the script does not).
  - `/hero|reference|sakura-spring|kyoto/i` featured regex is duplicated between `scripts/generate-wallpaper-manifest.mjs` and `src/hooks/useWallpaperLibrary.js`.
  - `/Komorebi_Archive/` base path and `wallpapers/hero/hero.png` path are hardcoded separately across configs, scripts, and hooks.
- **Fix:** Centralize shared constants in `shared/wallpaper-constants.js` and shared pure helpers in `shared/wallpaper-metadata.js`, imported by `vite.config.js`, `scripts/`, and `src/`.

### 11. Mixed Responsibilities and Unmemoized Library Construction
- **Files:** `src/hooks/useWallpaperLibrary.js`, `scripts/generate-wallpaper-manifest.mjs`
- **Problem:**
  - `useWallpaperLibrary.js` mixes manifest normalization, featured selection policy, `localStorage` state, and React hook wiring, and executes `buildLibrary()` on every render without `useMemo`.
  - `generate-wallpaper-manifest.mjs` mixes CLI execution, filesystem traversal, metadata formatting, and JSON writing in one script.
- **Fix:** Split pure manifest normalization/selection into `src/utils/wallpaper-library.js`, memoize inside `useWallpaperLibrary.js`, and separate `scripts/lib/manifest-generator.mjs` from the CLI entrypoint `scripts/generate-wallpaper-manifest.mjs`.

### 12. Oversized Full-Resolution Media Payloads in Gallery Grid
- **Files:** `public/wallpapers/sakura/*`, `src/components/WallpaperCard.jsx` (lines 15–21)
- **Problem:** The 39 images total **147.81 MB** (individual files up to 15.5 MB: `00001.jpg`, 13.6 MB: `00019.png`). Every `WallpaperCard` renders the full-resolution image directly inside a small `aspect-[4/5]` thumbnail slot.
- **Fix:** *(Deferred past Stage 1 to avoid changing build outputs/assets during cleanup)* Generate resized WebP/AVIF thumbnails for grid cards while serving full-resolution originals on modal open / download.

### 13. `color-scheme: light` on a Dark-Themed App & Inconsistent Light Modals
- **Files:** `src/styles/index.css` (line 6), `src/components/WallpaperGrid.jsx` (line 21), `src/components/WallpaperModal.jsx` (line 20)
- **Problem:** `:root` sets `color-scheme: light` despite the `#150a10` dark theme, rendering native browser scrollbars and form controls in light mode. Additionally, `WallpaperGrid` empty state and `WallpaperModal` retain light `bg-paper`/`bg-white/55` cards from an older light-theme design.
- **Fix:** Update `:root` to `color-scheme: dark;` in `src/styles/index.css`. *(Preserve modal/empty-state colors in Stage 1 to avoid unrequested visual changes; revisit in Stage 2+.)*

### 14. Hardcoded Base Path, Missing `.env.example`, and Missing `.env` Gitignore Rules
- **Files:** `vite.config.js` (line 5), `.gitignore`
- **Problem:** `base: '/Komorebi_Archive/'` is hardcoded with no environment override or `.env.example` template, and `.gitignore` does not ignore `.env` or `.env*.local` files.
- **Fix:** Support `VITE_BASE_PATH` with default `DEFAULT_BASE_PATH` (`'/Komorebi_Archive/'`), add `.env.example`, and add `.env` / `.env*.local` (preserving `.env.example`) to `.gitignore`.

### 15. Missing Image Error Handling & Masonry/Fixed-Aspect Mismatch
- **Files:** `src/components/WallpaperGrid.jsx` (line 7), `src/components/WallpaperCard.jsx` (lines 5–26)
- **Problem:** `WallpaperGrid` uses CSS multi-column layout (`columns-1 md:columns-2 xl:columns-3`) combined with Framer Motion `layout` while all cards force `aspect-[4/5]`, breaking horizontal reading order without variable heights. `WallpaperCard` also has no `onError` fallback when an image fails to load.
- **Fix:** Add graceful `onError` fallback state in `WallpaperCard` during Stage 1; document CSS Grid migration for post-Stage-1 UI improvements.

---

## Low

### 16. Inconsistent Naming Conventions Across Files and Manifest Schema
- **Files:** `src/data/wallpaperManifest.json`, `src/utils/wallpaper.js`, `src/hooks/useWallpaperLibrary.js` (lines 21, 23, 73), `src/components/Hero.jsx` (line 3), `public/wallpapers/sakura/`
- **Problem:**
  - File naming mixes `camelCase` (`wallpaperManifest.json`), `kebab-case` (`generate-wallpaper-manifest.mjs`), and generic singular (`wallpaper.js`).
  - `normalizeWallpaper()` handles 3 redundant field variants (`fileName || filename || name`, `src || url || path`), and prop names shift from `favoriteCount` (`useWallpaperLibrary`) to `favoritesCount` (`Hero`).
  - Image filenames in `public/wallpapers/sakura/` mix spaces/parentheses (`00004 (1).jpg`), numbers (`00001.jpg`), hash IDs (`file_00000000bfe871fda8da5351a3cacf1d_1769323092778.png`), and scraped slugs (`*-macos-wallpaper-*.jpg`).
- **Fix:** Standardize code file naming (`PascalCase.jsx` for components/pages/layouts, `use*.js` for hooks, `kebab-case` for utilities/config/data/scripts/tests). Keep existing wallpaper asset filenames untouched in Stage 1 to avoid breaking URLs.

### 17. Minor Accessibility & Reduced-Motion Gaps
- **Files:** `src/components/WallpaperCard.jsx` (line 11), `src/components/FloatingPetals.jsx` (lines 8–19), `src/styles/index.css`
- **Problem:**
  - Every `WallpaperCard` button uses the identical `aria-label="Open wallpaper preview"` and omits `type="button"`.
  - `FloatingPetals` lacks `aria-hidden="true"` and does not respect `prefers-reduced-motion: reduce`.
- **Fix:** Use `aria-label={`Open ${wallpaper.title} preview`}` and `type="button"` on `WallpaperCard`, add `aria-hidden="true"` to `FloatingPetals`, and disable petal animations under `@media (prefers-reduced-motion: reduce)`.

### 18. Fragile Extension Check in `isImageFile()`
- **File:** `src/utils/wallpaper.js` (lines 29–31)
- **Problem:** `fileName.slice(fileName.lastIndexOf('.')).toLowerCase()` passes `-1` to `.slice()` when `fileName` contains no `.`, checking the last character rather than returning `false`.
- **Fix:** Extract the extension safely by checking `dotIndex > 0` (or using `path.extname`-compatible logic in `shared/wallpaper-metadata.js`).

### 19. Stray Prompt Artifact in `README.md` and Undocumented Deploy/Host Setup
- **Files:** `README.md` (line 44), `vite.config.js` (lines 7–12), `package.json` vs `.github/workflows/deploy.yml`
- **Problem:**
  - `README.md` ends with a leftover chat prompt (`"If you'd like a shorter README, a README tailored for npm or a deploy guide added, tell me which and I'll update it."`).
  - `vite.config.js` binds `0.0.0.0` for `server` and `preview` without documentation, and `README.md` doesn't clarify manual `gh-pages` deploy vs GitHub Actions workflow, tests, or `.env.example`.
- **Fix:** Clean and update `README.md` after restructuring so it accurately describes the project layout, environment configuration, tests, and deployment.
