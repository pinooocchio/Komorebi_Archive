# Architecture

## 1. Overview and Tech Stack

**Komorebi Archive** is a static single-page web gallery showcasing curated desktop and anime/landscape wallpapers with a dark Kyoto sakura aesthetic.

### Tech Stack
- **UI Framework:** React 18 (`react`, `react-dom`)
- **Build Tool & Dev Server:** Vite 6 (`vite`, `@vitejs/plugin-react`)
- **Styling:** Tailwind CSS 3 (`tailwindcss`, `postcss`, `autoprefixer`) + custom global CSS (`src/styles/index.css`)
- **Animation:** Framer Motion 12 (`framer-motion`)
- **Tooling / Asset Manifest:** Node.js ESM script (`scripts/generate-wallpaper-manifest.mjs` + `scripts/lib/manifest-generator.mjs`)
- **Testing:** Node.js built-in test runner (`node:test`, `node:assert/strict`)
- **Hosting / Deployment:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`) and optional local `gh-pages` CLI (`package.json`)
- **Backend / Server:** None. This is a purely client-side static application with build-time manifest generation.

---

## 2. Install, Run, Build, and Test

**Prerequisites:** Node.js 18+ (verified on Node v24.12.0) and npm.

```powershell
# Install dependencies
npm install

# Optional: configure custom base path (defaults to /Komorebi_Archive/)
Copy-Item .env.example .env

# Scan public/wallpapers and regenerate src/data/wallpaper-manifest.json
npm run generate:wallpapers

# Run unit and manifest integrity tests
npm test

# Start development server (binds 0.0.0.0, served under VITE_BASE_PATH)
npm run dev

# Build production bundle into dist/ (runs generate:wallpapers via prebuild)
npm run build

# Preview production build locally
npm run preview

# Deploy dist/ to gh-pages branch manually
npm run deploy
```

---

## 3. Entry Points and Folder Structure

### Entry Points
- `index.html` — HTML shell loading `Noto Serif` and `Plus Jakarta Sans` fonts and mounting `/src/main.jsx` into `#root`.
- `src/main.jsx` — React 18 browser entry point wrapping `<App />` in `<React.StrictMode>` and importing `src/styles/index.css`.
- `scripts/generate-wallpaper-manifest.mjs` — CLI script entry point that scans `public/wallpapers` and writes `src/data/wallpaper-manifest.json`.
- `.github/workflows/deploy.yml` — CI/CD workflow triggered on pushes to `main` or manual dispatch; regenerates the manifest, builds `dist/`, and deploys to GitHub Pages.

### Naming Convention
- **React components, pages, and layouts:** `PascalCase.jsx` (`Hero.jsx`, `HomePage.jsx`, `AppLayout.jsx`)
- **React hooks:** `useCamelCase.js` (`useWallpaperLibrary.js`, `useEscapeKey.js`)
- **Shared modules, utilities, scripts, data, and tests:** `kebab-case` (`wallpaper-constants.js`, `public-path.js`, `wallpaper-manifest.json`, `manifest-generator.mjs`, `*.test.mjs`)

### Folder & File Map

```text
Komorebi_Archive/
├── .github/workflows/deploy.yml       # GitHub Actions CI workflow for Pages build & deploy
├── .env.example                       # Example environment variables (VITE_BASE_PATH)
├── .gitignore                         # Ignores node_modules, dist, .DS_Store, *.log, and .env*
├── index.html                         # Root HTML document and font links
├── package.json                       # Package metadata, dependencies, and npm scripts
├── package-lock.json                  # Exact dependency lockfile
├── postcss.config.js                  # PostCSS pipeline enabling Tailwind and Autoprefixer
├── README.md                          # Project overview, layout, and usage instructions
├── tailwind.config.js                 # Tailwind theme tokens, colors, and petal animation
├── vite.config.js                     # Vite config reading VITE_BASE_PATH (default /Komorebi_Archive/)
├── docs/
│   ├── ARCHITECTURE.md                # System overview, setup, structure, data flow, assumptions
│   ├── CHANGES.md                     # Record of structural cleanup moves and fixes
│   └── FLAWS.md                       # Prioritized audit of codebase flaws
├── public/
│   └── wallpapers/                    # Static image assets copied verbatim to dist/wallpapers/
│       ├── hero/                      # Dedicated hero banner image (hero.png)
│       └── sakura/                    # Main collection of wallpaper images (38 files)
├── scripts/
│   ├── generate-wallpaper-manifest.mjs # CLI runner writing src/data/wallpaper-manifest.json
│   └── lib/
│       └── manifest-generator.mjs     # Recursive deterministic wallpaper scanner & manifest builder
├── shared/
│   ├── wallpaper-constants.js         # Single source of truth for base path, paths, extensions, patterns
│   └── wallpaper-metadata.js          # Pure filename, extension, ID, and featured helpers
├── src/
│   ├── App.jsx                        # Root React component wrapping HomePage in AppLayout
│   ├── main.jsx                       # Mounts React tree into #root
│   ├── components/
│   │   ├── FloatingPetals.jsx         # Decorative animated falling sakura petals (aria-hidden)
│   │   ├── Hero.jsx                   # Full-width featured wallpaper banner with intro copy
│   │   ├── WallpaperCard.jsx          # Clickable thumbnail card with fallback error handling
│   │   ├── WallpaperGrid.jsx          # Responsive gallery grid and empty-state fallback
│   │   └── WallpaperModal.jsx         # Accessible dialog modal (Escape, ARIA, scroll lock, download)
│   ├── data/
│   │   └── wallpaper-manifest.json    # Auto-generated JSON catalog from public/wallpapers (39 entries)
│   ├── hooks/
│   │   ├── useEscapeKey.js            # Reusable window Escape-key listener hook
│   │   └── useWallpaperLibrary.js     # Memoized React hook exposing normalized wallpapers and hero
│   ├── layouts/
│   │   └── AppLayout.jsx              # Dark gradient background, atmospheric overlays, petals layer
│   ├── pages/
│   │   └── HomePage.jsx               # Coordinates wallpaper data, selected modal state, and layout
│   ├── styles/
│   │   └── index.css                  # Tailwind directives, dark color-scheme, reduced-motion, glow
│   └── utils/
│       ├── public-path.js             # Base-aware public URL resolution & segment URI-encoding
│       └── wallpaper-library.js       # Pure manifest normalization & featured wallpaper selection
└── tests/
    ├── manifest-generator.test.mjs    # Tests deterministic sorting, ID uniqueness, and manifest sync
    ├── public-path.test.mjs           # Tests base-path normalization and segment URI encoding
    └── wallpaper-metadata.test.mjs    # Tests extension checks, formatting, normalization, and featured logic
```

---

## 4. Data Flow and Module Dependencies

1. **Shared Configuration & Metadata (`shared/`):**
   - `shared/wallpaper-constants.js` holds `DEFAULT_BASE_PATH`, `WALLPAPER_PUBLIC_ROOT`, `HERO_WALLPAPER_PATH`, `IMAGE_EXTENSIONS`, and `FEATURED_NAME_PATTERN`.
   - `shared/wallpaper-metadata.js` provides `getFileExtension`, `isImageFile`, `titleFromFileName`, `createWallpaperId`, and `isFeaturedWallpaper`.
   - Both the Node manifest generator (`scripts/`) and the Vite/React app (`vite.config.js`, `src/utils/`) import from `shared/` with zero duplication.

2. **Build-Time Asset Indexing (`scripts/`):**
   - Media files live under `public/wallpapers/<collection>/<filename>`.
   - `scripts/generate-wallpaper-manifest.mjs` invokes `writeWallpaperManifest()` in `scripts/lib/manifest-generator.mjs`, which recursively scans `public/wallpapers/`, sorts entries deterministically, filters via `isImageFile()`, builds collision-free IDs (`wallpapers/<collection>/<filename>`), and writes `src/data/wallpaper-manifest.json`.
   - `package.json` wires `prebuild` to `npm run generate:wallpapers`, and `.github/workflows/deploy.yml` also executes it before `npm run build`.

3. **Runtime Data Loading & Normalization (`src/utils/` & `src/hooks/`):**
   - `src/hooks/useWallpaperLibrary.js` memoizes `buildWallpaperLibrary(rawManifest)` from `src/utils/wallpaper-library.js`.
   - `normalizeWallpaper()` formats missing titles via `titleFromFileName()` and resolves `src` with `resolvePublicPath()` (`src/utils/public-path.js`), which prefixes `import.meta.env.BASE_URL` (default `/Komorebi_Archive/`) and encodes special filename segments such as spaces and parentheses.
   - `selectFeaturedWallpaper()` picks the hero in order: `HERO_WALLPAPER_PATH` (`wallpapers/hero/hero.png`), `featured: true`, `FEATURED_NAME_PATTERN`, or the first wallpaper.

4. **UI Rendering & Interaction (`src/pages/`, `src/components/`, `src/layouts/`):**
   - `App.jsx` wraps `HomePage` inside `AppLayout` (`FloatingPetals` + layered dark gradients).
   - `HomePage.jsx` renders `Hero`, `WallpaperGrid` -> `WallpaperCard`, and `WallpaperModal` (with `useEscapeKey` dismissal, ARIA dialog attributes, body scroll lock, and safe download links).

```text
                    shared/wallpaper-constants.js & shared/wallpaper-metadata.js
                   ╱                        │                                  ╲
                  ▼                         ▼                                   ▼
           vite.config.js     scripts/lib/manifest-generator.mjs      src/utils/public-path.js
                                            │                         src/utils/wallpaper-library.js
                                            ▼                                   │
public/wallpapers/* ──────▶ src/data/wallpaper-manifest.json ───────────────────┘
                                                                                │
                                                                                ▼
                                                                  src/hooks/useWallpaperLibrary.js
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

1. **Inclusion of `hero.png` in the Gallery Grid:** `scripts/lib/manifest-generator.mjs` scans all subfolders under `public/wallpapers/`, including `hero/hero.png`, so `hero.png` appears both in `Hero` and as the first card in `WallpaperGrid`. This existing behavior was preserved during Stage 1.
2. **Dark/Light Modal Styling Contrast:** `AppLayout` and `Hero` use a dark `#150a10` theme, while `WallpaperModal` (`bg-paper text-ink`) and `WallpaperGrid` empty state (`bg-white/55 text-ink`) use a light card surface. Stage 1 fixed `:root { color-scheme: dark; }` and dropped Tailwind opacity modifiers without altering intentional modal/card surface colors.
3. **Collection Naming vs. Content:** Images are stored under `public/wallpapers/sakura/`, though many files depict general anime characters and night scenes. Existing asset filenames and paths were preserved in Stage 1 so external/cached URLs remain unchanged.
4. **Dual Deployment Configs:** `.github/workflows/deploy.yml` deploys via `actions/deploy-pages@v4`, while `package.json` retains `"deploy": "gh-pages -d dist"` for manual publishing. Both remain intact.
5. **Dev/Preview `0.0.0.0` Host Binding:** `vite.config.js` binds `server.host` and `preview.host` to `'0.0.0.0'` for LAN testing, preserved for compatibility.
