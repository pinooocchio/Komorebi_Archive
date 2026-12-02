# Reference Study Notes

**Reference:**
- Live site: https://lonelyomen.github.io/xlonely-wallpapers/
- Source repository: https://github.com/LonelyOmen/xlonely-wallpapers

---

## 1. How the Reference Is Built

### Tech Stack & Deployment Architecture
- **Frontend:** Vanilla HTML (`index.html`), CSS (`styles.css`), and imperative JavaScript (`app.js`) with no bundler or framework dependencies. Uses native `<dialog>` elements for modals and Google Fonts (`DM Sans`, `Manrope`).
- **Catalog & Previews Build:** Python pipeline (`scripts/build_catalog.py`) using Pillow for image dimensions/WebP thumbnails/dominant color extraction and `ffmpeg`/`ffprobe` for video poster extraction, dimensions, and FPS, plus manual overrides in `scripts/seed-metadata.json`.
- **Lean Pages Deployment:** `.github/workflows/pages.yml` uses `sparse-checkout` so GitHub Pages only deploys `index.html`, `app.js`, `styles.css`, `catalog.json`, `previews/`, and admin/submission stubs. Full-resolution originals stay in `wallpapers/` on GitHub and are loaded/downloaded directly via `raw.githubusercontent.com` / `github.com/.../raw/refs/heads/main/...?download=1`.
- **Optional External Sources & Community Backend:** Integrates a third-party GitHub repo (`CantonyEddy/MyWallpaper`) via the GitHub Trees API (backed by prebuilt thumbnails in a `cantony-thumbnails` GitHub Release) and a Cloudflare Worker + D1 community submission/moderation service (`cloudflare/worker.mjs`, `admin.html`, `admin.js`).

### Layout, Filters & Card Grid
- **Page Shell:** Sticky/clean top header bar, editorial hero with live counters (`945 wallpapers`, `25 live scenes`, `920 still images` when inspected), rounded dark-surface library panel, and footer.
- **Filter Controls:**
  - Collection source tabs (`My collection`, `Community`, `CantonyEddy`, `Everything`) with item counts.
  - Real-time search bar (`/` keyboard shortcut to focus) matching title, format, kind, contributor, category, and colors.
  - Format-kind toggle (`All`, `Still`, `Live`).
  - 9-color mood filter (`red`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`, `white`, `black`).
  - Dynamic folder-based category pills when viewing `CantonyEddy`, plus `Clear filters` and empty-state `Reset filters`.
- **Card Grid:** Responsive CSS Grid (`4` columns on desktop, `3` at `<=900px`, `2` at `<=650px`) paginated in batches of `120` with a `Load more` button. Cards render fixed-height landscape `<img>` thumbnails (`160px` desktop height, `object-fit: cover`), kind/format badges (`▧ STILL` / `▶ LIVE`, `PNG`, `MP4`, etc.), title, resolution/FPS metadata, and color swatches.

### Preview Modal & Data Loading
- **Data Loading:** Fetches `catalog.json` on startup (and optionally Worker API + GitHub Trees API with 1-hour `localStorage` caching). Grid `<img>` tags use `loading="lazy"` and point at tiny WebP/JPEG thumbnails (`~1–41 KB`); full-resolution images and videos are fetched only when opening a card.
- **Preview Modal (`<dialog id="viewer">`):** Closes via `×` button, `Escape`, or backdrop click. Displays uncropped media (`object-fit: contain`), kind label, title, metadata (`resolution · format · FPS · category`), contributor credit, and a direct `Download original ↗` link.

### Handling Live vs. Still Wallpapers
- **Storage & Build:** Still images live in `wallpapers/still/` and animated/video wallpapers live in `wallpapers/live/` (`.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`, plus multi-frame `.gif` detected via Pillow). `build_catalog.py` extracts a `480×300` JPEG poster frame at `t=1s` via `ffmpeg` (falling back to a generated placeholder if `ffmpeg` is missing) and reads resolution/FPS via `ffprobe`.
- **Grid vs. Modal Behavior:** In the grid, live wallpapers stay lightweight by rendering only their static poster `<img>` alongside a `▶ LIVE` badge and FPS label (no `<video>` elements in the grid). Clicking a live video card opens `<dialog id="viewer">` and mounts `<video controls autoplay loop playsinline>` streaming over HTTP range requests (`206`). Closing the dialog clears `#viewer-media` immediately so playback stops cleanly.

---

## 2. What the Reference Does That Komorebi Archive Doesn't

1. **Lightweight Thumbnail Previews & Small Deploy Artifacts:** Pre-generates `480×300` WebP/JPEG previews (`~1–41 KB`) for grid cards instead of loading full-resolution files (up to `15.5 MB` each / `147.81 MB` total in `Komorebi_Archive`) directly in the gallery grid.
2. **Live Wallpaper Support:** Supports video (`.mp4`, `.webm`, `.mov`) and animated `.gif` wallpapers with extracted poster frames, FPS metadata, `▶ LIVE` badges, and modal `<video>` playback with automatic cleanup on close.
3. **Rich Catalog Metadata:** Extracts and displays image/video `resolution`, `format`, `bytes`, `fps`, and dominant/tagged `colors` in `catalog.json`, on cards, and inside the modal.
4. **Interactive Search, Filtering & Pagination:** Provides live text search (with `/` shortcut), `All / Still / Live` filter tabs, 9-color mood swatches, collection/category filters, result counts, filter reset, and `120`-item batch pagination (`Load more`).
5. **Uncropped Desktop-Friendly Previews & True CSS Grid:** Uses a balanced left-to-right CSS Grid with landscape card thumbnails (`160px` height) and `object-fit: contain` inside the preview modal instead of portrait `4/5` CSS-column cropping (`columns-*`) and `object-cover` modal panels that clip widescreen wallpapers.
6. **External & Community Integrations:** Supports third-party GitHub repo browsing and moderated community uploads via Cloudflare Workers/D1.

---

## 3. What Komorebi Archive Already Does Better

1. **Componentized Modern Architecture:** Cleanly separates UI components, custom hooks, pure utilities, shared constants (`shared/`), and build scripts (`scripts/lib/`) with React 18, Vite, and Tailwind CSS, avoiding a monolithic imperative `app.js` that injects raw HTML template strings via `innerHTML`.
2. **Automated Testing & Manifest Integrity Checks:** Includes `npm test` (`11` passing tests under `tests/`) verifying metadata parsing, URL segment encoding, deterministic sorting, ID uniqueness, and sync between `public/wallpapers/` and `src/data/wallpaper-manifest.json`; the reference has no automated test suite.
3. **Collision-Free IDs & Pure Node ESM Tooling:** Preserves file extensions in wallpaper IDs (`wallpapers/sakura/00035.jpg` vs `00035.png`) and builds the manifest with zero external binary dependencies in Node ESM. By contrast, `xlonely-wallpapers` strips extensions for still preview filenames (`src.stem + '.webp'`), which risks filename collisions if `.jpg` and `.png` share a stem.
4. **Automatic Build Sync (`prebuild`):** `npm run build` automatically regenerates `src/data/wallpaper-manifest.json` via `prebuild`, whereas the reference relies on developers manually running `./scripts/build_catalog.py` before committing.
5. **Atmospheric Visual Identity & Reduced-Motion Support:** Offers a cohesive Kyoto sakura aesthetic (`Noto Serif` + `Plus Jakarta Sans`, `FloatingPetals` respecting `prefers-reduced-motion`, Framer Motion transitions, and a full-bleed featured `Hero` image) plus explicit `aria-modal` / `aria-labelledby` dialog semantics and card image `onError` fallbacks.
6. **Single-Source Config & URL Safety:** Centralizes `DEFAULT_BASE_PATH` (`VITE_BASE_PATH` via `.env.example`) and safely handles filenames containing spaces and parentheses (`00004 (1).jpg`).

---

## 4. Short List of Features Worth Adopting

1. **Thumbnail Generation & Rich Manifest Metadata:**
   - Generate lightweight WebP/JPEG card previews (e.g., `480px` wide) during build/indexing so the gallery grid stops downloading multi-megabyte originals on initial load.
   - Add `format`, `resolution`, `bytes`, and dominant/tagged `colors` fields to `wallpaper-manifest.json` and surface them in `WallpaperCard` / `WallpaperModal`.
2. **Search, Type (`Still` / `Live`), Collection, and Color Filtering:**
   - Add a client-side filter toolbar above `WallpaperGrid` supporting instant text search (`/` shortcut), collection/folder filter, `All / Still / Live` tabs, color mood pills, active result count, and a `Clear filters` button.
3. **Live Wallpaper Support (`wallpapers/live/`):**
   - Extend the manifest generator to index `.mp4`/`.webm`/animated `.gif` under `public/wallpapers/live/`, generate or attach static poster frames (`ffmpeg` optional with graceful fallback), tag cards with a `LIVE` badge + FPS, and render `<video controls autoplay loop playsinline>` inside `WallpaperModal` (unmounting cleanly when closed).
4. **Landscape-Friendly CSS Grid & Uncropped Modal Preview:**
   - Replace `columns-1 md:columns-2 xl:columns-3` + forced `aspect-[4/5]` cards with a responsive CSS Grid (`grid-cols-*`) suited to landscape desktop wallpapers, and switch `WallpaperModal` from `object-cover` to `object-contain` so full wallpapers can be inspected without cropping.
5. **Batch Pagination (`Load more`) & Optional Local Favorites:**
   - Render gallery cards in batches (e.g., 24–60 per page) with a `Load more` control as the archive scales, and optionally re-introduce persisted favorites with real UI toggles in cards/modal.
