# Architecture

## 1. Overview and Tech Stack

**Komorebi Archive** is a static single-page wallpaper gallery showcasing curated still and live wallpapers in an obsidian dark studio interface with soft sakura accents (`#f3b6cc`).

### Tech Stack
- **UI Framework:** React 18 (`react`, `react-dom`)
- **Build Tool & Dev Server:** Vite 6 (`vite`, `@vitejs/plugin-react`)
- **Styling:** Tailwind CSS 3 (`tailwindcss`, `postcss`, `autoprefixer`) + custom CSS (`src/styles/index.css`)
- **Animation:** Framer Motion 12 (`framer-motion`)
- **Media Processing & Thumbnails:** `sharp` (devDependency) for WebP preview generation, dimensions, animated-frame detection, and HSV color bucketing; optional `ffmpeg`/`ffprobe` CLI integration for video live wallpapers
- **Testing:** Node.js built-in test runner (`node:test`, `node:assert/strict`)
- **Hosting / Deployment:** GitHub Pages via `.github/workflows/deploy.yml` and optional local `gh-pages` CLI (`package.json`)
- **Backend / Server:** None. All filtering, sorting, searching, and favorites persistence (`localStorage`) run client-side against the build-time manifest.

---

## 2. Entry Points and Folder Structure

### Entry Points
- `index.html` — HTML shell loading `Manrope` + `Plus Jakarta Sans` fonts, `/favicon.svg`, and mounting `/src/main.jsx`.
- `src/main.jsx` — React 18 browser entry point importing `src/styles/index.css`.
- `scripts/generate-wallpaper-manifest.mjs` — CLI runner generating WebP previews and `src/data/wallpaper-manifest.json`.
- `.github/workflows/deploy.yml` — CI workflow triggered on `main` pushes / manual dispatch.

### Folder & File Map

```text
Komorebi_Archive/
├── .github/workflows/deploy.yml       # GitHub Actions Pages build & deploy workflow
├── .env.example                       # Environment variable template (VITE_BASE_PATH)
├── .gitignore                         # Ignores node_modules, dist, logs, and .env*
├── index.html                         # Root HTML shell
├── package.json                       # Scripts (dev, test, prebuild, build, generate:wallpapers)
├── package-lock.json                  # Exact dependency lockfile
├── postcss.config.js                  # PostCSS pipeline (Tailwind + Autoprefixer)
├── README.md                          # Setup, features, and structure guide
├── tailwind.config.js                 # Obsidian/sakura color palette & Manrope/Jakarta fonts
├── vite.config.js                     # Vite config reading VITE_BASE_PATH
├── docs/
│   ├── ARCHITECTURE.md                # System overview, file map, and data flow
│   ├── CHANGES.md                     # Stage 1 cleanup + Stage 2 overhaul summary
│   ├── FLAWS.md                       # Initial pre-cleanup flaw audit
│   └── REFERENCE_NOTES.md             # Comparison notes with reference gallery
├── public/
│   ├── favicon.svg                    # Vector sakura emblem icon
│   ├── previews/                      # Generated 520×325 WebP gallery thumbnails
│   └── wallpapers/                    # Original still & live wallpaper files by collection
├── scripts/
│   ├── generate-wallpaper-manifest.mjs # CLI entrypoint (supports --force)
│   └── lib/
│       ├── manifest-generator.mjs     # Deterministic scan, concurrency pool & JSON writer
│       └── media-analyzer.mjs         # Sharp/ffprobe metadata, HSV color bucketing & WebP builder
├── shared/
│   ├── wallpaper-constants.js         # Single source of truth for extensions, colors, page size, paths
│   └── wallpaper-metadata.js          # Pure title, extension, collection, ID & byte helpers
├── src/
│   ├── App.jsx                        # Root component rendering HomePage
│   ├── main.jsx                       # ReactDOM mount point
│   ├── components/
│   │   ├── Footer.jsx                 # Site footer with GitHub link
│   │   ├── Header.jsx                 # Top navigation bar with brand, Saved pill, and GitHub link
│   │   ├── Hero.jsx                   # Editorial hero banner, live stats, and Featured scene card
│   │   ├── Icons.jsx                  # Shared inline SVG icon set
│   │   ├── LibraryToolbar.jsx         # Collection tabs, `/` search, type tabs, sort & color swatches
│   │   ├── WallpaperCard.jsx          # 16:10 card with preview, badges, save toggle & swatches
│   │   ├── WallpaperGrid.jsx          # 4-col responsive CSS grid, Load More pagination & empty state
│   │   └── WallpaperModal.jsx         # Uncropped dark dialog (img/video, ←/→, Esc, color filter, download)
│   ├── data/
│   │   └── wallpaper-manifest.json    # Auto-generated catalog with dimensions, colors & preview paths
│   ├── hooks/
│   │   ├── useSearchHotkey.js         # `/` keyboard shortcut to focus search
│   │   └── useWallpaperLibrary.js     # Memoized library state & persisted favorites hook
│   ├── layouts/
│   │   └── AppLayout.jsx              # Shell combining Header, centered main container & Footer
│   ├── pages/
│   │   └── HomePage.jsx               # Filter, sort, pagination & modal coordination
│   ├── styles/
│   │   └── index.css                  # Tailwind layers, dark radial backdrop, reduced-motion rules
│   └── utils/
│       ├── favorites-storage.js       # Guarded localStorage favorites reader/writer
│       ├── public-path.js             # Base-aware public URL resolution & segment URI-encoding
│       └── wallpaper-library.js       # Normalization, collection aggregation, filtering & sorting
└── tests/
    ├── manifest-generator.test.mjs    # Color classification, preview generation & manifest-sync tests
    ├── public-path.test.mjs           # URL resolution & segment encoding tests
    └── wallpaper-metadata.test.mjs    # Metadata helpers, filtering, sorting & storage guard tests
```

---

## 3. Data Flow

1. **Build-Time Preview & Metadata Pipeline:**
   - `scripts/generate-wallpaper-manifest.mjs` calls `writeWallpaperManifest()` in `scripts/lib/manifest-generator.mjs`.
   - `scripts/lib/media-analyzer.mjs` reads each image/video under `public/wallpapers/`, generates a `520×325` WebP thumbnail in `public/previews/<collection>/<fileName>.webp` (skipping up-to-date thumbnails unless `--force` is passed), extracts dimensions/FPS/bytes, classifies up to 3 dominant HSV mood colors, and flags animated GIFs/videos as `kind: 'live'`.
   - Results are sorted deterministically and written to `src/data/wallpaper-manifest.json`.

2. **Client Runtime:**
   - `useWallpaperLibrary()` normalizes manifest entries via `buildWallpaperLibrary()` (`src/utils/wallpaper-library.js`), resolving both `src` and `previewSrc` via `resolvePublicPath()`, and manages `localStorage` favorites safely via `favorites-storage.js`.
   - `HomePage` applies `filterWallpapers()` (`collection`, `kind`, `color`, `query`, `favoriteIds`) and `sortWallpapers()` (`featured`, `name-asc`, `resolution-desc`, `size-desc`), slices to `visibleCount` (`PAGE_SIZE = 24`), and synchronizes modal `←`/`→` navigation to the active filtered list.
   - `WallpaperCard` loads tiny WebP thumbnails (`public/previews/`), while `WallpaperModal` loads the full-resolution image (`object-contain`) or `<video controls autoPlay loop playsInline>` only when opened.
