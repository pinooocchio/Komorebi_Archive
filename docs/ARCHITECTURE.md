# Architecture

## 1. Overview and Tech Stack

**Komorebi Archive** is a static single-page web gallery showcasing curated desktop and anime/landscape wallpapers with a dark Kyoto sakura aesthetic.

### Tech Stack
- **UI Framework:** React 18 (`react`, `react-dom`)
- **Build Tool & Dev Server:** Vite 6 (`vite`, `@vitejs/plugin-react`)
- **Styling:** Tailwind CSS 3 (`tailwindcss`, `postcss`, `autoprefixer`) + custom global CSS (`src/styles/index.css`)
- **Animation:** Framer Motion 12 (`framer-motion`)
- **Tooling / Asset Manifest:** Node.js ESM script (`scripts/generate-wallpaper-manifest.mjs`)
- **Hosting / Deployment:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`) and optional local `gh-pages` CLI (`package.json`)
- **Backend / Server:** None. This is a purely client-side static application with build-time manifest generation.

---

## 2. Install, Run, Build, and Test

**Prerequisites:** Node.js 18+ (tested on Node v24.12.0) and npm.

```powershell
# Install dependencies
npm install

# Scan public/wallpapers and regenerate src/data/wallpaperManifest.json
npm run generate:wallpapers

# Start development server (binds 0.0.0.0, served under /Komorebi_Archive/)
npm run dev

# Build production bundle into dist/
npm run build

# Preview production build locally
npm run preview

# Deploy dist/ to gh-pages branch manually
npm run deploy
```

**Tests:** No test suite or `npm test` script currently exists in the repository.

---

## 3. Entry Points and Folder Structure

### Entry Points
- `index.html` — HTML shell loading Google Fonts and mounting `/src/main.jsx` into `#root`.
- `src/main.jsx` — React 18 browser entry point wrapping `<App />` in `<React.StrictMode>` and importing `src/styles/index.css`.
- `scripts/generate-wallpaper-manifest.mjs` — CLI script entry point that scans `public/wallpapers` and writes `src/data/wallpaperManifest.json`.
- `.github/workflows/deploy.yml` — CI/CD entry point triggered on pushes to `main` or manual dispatch; regenerates the manifest, builds `dist/`, and deploys to GitHub Pages.

### Folder & File Map

```text
Komorebi_Archive/
├── .github/workflows/deploy.yml       # GitHub Actions CI workflow for Pages build & deploy
├── .gitignore                         # Ignores node_modules, dist, .DS_Store, and *.log
├── index.html                         # Root HTML document and font links
├── package.json                       # Package metadata, dependencies, and npm scripts
├── package-lock.json                  # Exact dependency lockfile
├── postcss.config.js                  # PostCSS pipeline enabling Tailwind and Autoprefixer
├── README.md                          # Project overview and usage instructions
├── tailwind.config.js                 # Tailwind theme tokens, custom colors, and animations
├── vite.config.js                     # Vite config with /Komorebi_Archive/ base path
├── public/
│   └── wallpapers/                    # Static image assets copied verbatim to dist/wallpapers/
│       ├── hero/                      # Dedicated hero banner image (hero.png)
│       └── sakura/                    # Main collection of wallpaper images (38 files)
├── scripts/
│   └── generate-wallpaper-manifest.mjs # Scans public/wallpapers to generate JSON manifest
└── src/
    ├── App.jsx                        # Root React component wrapping HomePage in AppLayout
    ├── main.jsx                       # Mounts React tree into #root
    ├── assets/                        # Empty unused directory (untracked by Git)
    ├── components/
    │   ├── FloatingPetals.jsx         # Renders 16 animated falling sakura petals
    │   ├── Hero.jsx                   # Full-width featured wallpaper banner with intro copy
    │   ├── WallpaperCard.jsx          # Clickable thumbnail card in the gallery grid
    │   ├── WallpaperGrid.jsx          # Multi-column gallery grid and empty-state fallback
    │   └── WallpaperModal.jsx         # Fullscreen lightbox modal with image preview & download
    ├── data/
    │   └── wallpaperManifest.json     # Static JSON catalog generated from public/wallpapers
    ├── hooks/
    │   └── useWallpaperLibrary.js     # Loads/normalizes manifest, selects hero, tracks favorites
    ├── layouts/
    │   └── AppLayout.jsx              # Dark gradient background, atmospheric overlays, petals layer
    ├── pages/
    │   └── HomePage.jsx               # Coordinates wallpaper data, selected modal state, and layout
    ├── styles/
    │   └── index.css                  # Tailwind directives, base document styles, utility classes
    └── utils/
        └── wallpaper.js               # Public path prefix resolution and filename formatting
```

---

## 4. Data Flow and Module Dependencies

1. **Build-Time Asset Indexing:**
   - Media files live under `public/wallpapers/<collection>/<filename>`.
   - `scripts/generate-wallpaper-manifest.mjs` recursively walks `public/wallpapers/`, filters by image extensions (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`), derives titles and featured flags, and writes `src/data/wallpaperManifest.json`.
   - In GitHub Actions (`.github/workflows/deploy.yml`), `npm run generate:wallpapers` runs right before `npm run build` so the deployed bundle includes all assets on disk.

2. **Runtime Data Loading & Normalization:**
   - `src/hooks/useWallpaperLibrary.js` imports `src/data/wallpaperManifest.json` directly (bundled by Vite).
   - Each manifest entry passes through `normalizeWallpaper()`, which resolves `src` using `resolvePublicPath()` in `src/utils/wallpaper.js` (prepending `import.meta.env.BASE_URL`, configured as `/Komorebi_Archive/` in `vite.config.js`).
   - `buildLibrary()` picks `featuredWallpaper` by checking:
     1. Exact match for `/wallpapers/hero/hero.png`, then
     2. First entry with `featured: true`, then
     3. Filename/title matching `/hero|reference|sakura-spring|kyoto/i`, then
     4. First item in the array (or `null`).

3. **UI Rendering & Interaction:**
   - `src/App.jsx` renders `AppLayout` (`src/layouts/AppLayout.jsx`), which provides the layered radial gradient background and `FloatingPetals` (`src/components/FloatingPetals.jsx`).
   - `HomePage` (`src/pages/HomePage.jsx`) consumes `useWallpaperLibrary()` and maintains local `selectedWallpaper` state:
     - Passes `featured` to `Hero` (`src/components/Hero.jsx`).
     - Passes `wallpapers` and `setSelectedWallpaper` to `WallpaperGrid` (`src/components/WallpaperGrid.jsx`), which renders `WallpaperCard` (`src/components/WallpaperCard.jsx`) items.
     - Clicking any card opens `WallpaperModal` (`src/components/WallpaperModal.jsx`), displaying a larger preview and a direct `<a download>` link to `wallpaper.src`.

```text
public/wallpapers/* ──(generate-wallpaper-manifest.mjs)──▶ src/data/wallpaperManifest.json
                                                                    │
                                                                    ▼
src/utils/wallpaper.js ◀── src/hooks/useWallpaperLibrary.js ◀───────┘
                                    │
                                    ▼
                          src/pages/HomePage.jsx
                         ╱          │           ╲
                        ▼           ▼            ▼
                    Hero.jsx  WallpaperGrid  WallpaperModal
                                    │
                                    ▼
                              WallpaperCard
```

---

## 5. Unclear Areas and Assumptions

1. **Inclusion of `hero.png` in the Gallery Grid:** `scripts/generate-wallpaper-manifest.mjs` scans all subfolders under `public/wallpapers/`, including `hero/hero.png`. Consequently, `hero.png` appears both as the `Hero` background and as the first card inside `WallpaperGrid`. It is assumed this current behavior is intentional and should be preserved during Stage 1 restructuring.
2. **Incomplete Favorites Feature:** `useWallpaperLibrary.js` persists a `komorebi-archive:favorites` key in `localStorage` and exposes `favorites`, `favoriteCount`, `toggleFavorite`, and `isFavorite`, and `HomePage.jsx` passes `favoritesCount` to `Hero.jsx`, yet no component renders or triggers favorites. It is assumed this is leftover/unwired scaffolding from an earlier iteration.
3. **Remnants of an Earlier Light Theme:** `index.html` loads `Cormorant Garamond`, `src/styles/index.css` declares `color-scheme: light`, `.washi-texture`, and `.grain`, `WallpaperGrid` empty state uses `bg-white/55 text-ink`, and `WallpaperModal` uses `bg-paper text-ink`, while `AppLayout` and `Hero` use a dark `#150a10` theme. It is assumed the dark theme is the current intended design and the light-theme modals/empty-state styling are intentional current behavior unless confirmed otherwise.
4. **Collection Naming vs. Content:** Images are stored under `public/wallpapers/sakura/`, although many images depict general anime characters and night scenes rather than cherry blossoms. No folder renaming of `public/wallpapers/sakura/` is assumed necessary in Stage 1 so existing asset URLs remain unchanged.
5. **Dual Deployment Configs:** `.github/workflows/deploy.yml` deploys via `actions/deploy-pages@v4`, while `package.json` also provides `"deploy": "gh-pages -d dist"`. It is assumed both deployment workflows should continue to work.
