# Komorebi Archive

**Komorebi Archive** is a browsable gallery of curated still and live wallpapers built with React, Vite, Tailwind CSS, and Framer Motion. It pairs an obsidian dark studio interface with a Sakura-accented palette, automated WebP preview generation, mood color filtering, saved favorites, and full-resolution preview/download support.

## Features

- **Still & Live Wallpaper Support:** Indexes static images (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`) and live video/animated wallpapers (`.mp4`, `.webm`, `.mov`, `.mkv`, `.avi`, multi-frame `.gif`).
- **Lightweight Grid Previews:** Generates `520×325` WebP thumbnails (`public/previews/`) via `sharp` (with optional `ffmpeg`/`ffprobe` support for video poster frames & FPS) so the gallery stays fast while serving originals on inspect/download.
- **Interactive Discovery:** Collection tabs (`All scenes`, folder collections, `Saved`), real-time search (`/` shortcut), `All / Still / Live` type tabs, 9 mood color swatches, sort selector (`Featured`, `Name A–Z`, `Resolution`, `File size`), and batch pagination (`Load more`).
- **Lightbox Inspection:** Uncropped `object-contain` preview modal with `<video>` playback for live scenes, `←` / `→` keyboard navigation, `Escape` / backdrop close, clickable color mood chips, local favorites persistence, and direct original download.

## Prerequisites

- Node.js 18+ (verified on Node v24.12.0) and npm
- Optional: `ffmpeg` and `ffprobe` on `PATH` for extracting poster frames and FPS from live video wallpapers (falls back to a clean placeholder if absent)

## Quick Start

```powershell
# Install dependencies
npm install

# Optional: configure custom base path
Copy-Item .env.example .env

# Generate WebP thumbnails and src/data/wallpaper-manifest.json
npm run generate:wallpapers

# Start the development server
npm run dev
```

## Available Scripts

- `npm run dev` — start the Vite development server (`0.0.0.0`)
- `npm test` — run unit, media-analysis, and manifest integrity tests (`node --test`)
- `npm run generate:wallpapers` — scan `public/wallpapers/`, generate WebP previews in `public/previews/`, and update `src/data/wallpaper-manifest.json` (pass `-- --force` to rebuild all thumbnails)
- `npm run build` — regenerate manifest/previews (`prebuild`) and build the production bundle into `dist/`
- `npm run preview` — preview the production build locally (`0.0.0.0`)
- `npm run deploy` — publish `dist/` manually via `gh-pages` (CI also deploys pushes to `main` via `.github/workflows/deploy.yml`)

## Environment Configuration

Copy `.env.example` to `.env` when overriding defaults:

- `VITE_BASE_PATH` — base URL path for Vite assets and routing (defaults to `/Komorebi_Archive/`)

## Project Structure

- `public/wallpapers/` — original wallpaper media grouped by collection (`hero/`, `sakura/`, optional `live/`)
- `public/previews/` — generated `520×325` WebP thumbnails for fast gallery rendering
- `shared/` — single-source constants (`wallpaper-constants.js`) and pure metadata/formatting helpers (`wallpaper-metadata.js`)
- `scripts/` — CLI runner (`generate-wallpaper-manifest.mjs`) and modular media analysis & manifest builder (`scripts/lib/`)
- `src/` — React application (`components/`, `data/`, `hooks/`, `layouts/`, `pages/`, `styles/`, `utils/`)
- `tests/` — automated unit and manifest-sync tests (`node --test`)
- `docs/` — architecture, flaw audit, reference notes, and changelog

## Adding Wallpapers

1. Place still images into `public/wallpapers/<collection>/` (e.g. `sakura/`) or video/animated scenes into `public/wallpapers/live/`.
2. Run `npm run generate:wallpapers` (or `npm run build`).
3. Run `npm test` to verify all previews and manifest entries match cleanly.
