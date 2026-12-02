# Komorebi Archive

Komorebi Archive is a static wallpaper gallery built with React, Vite, Tailwind CSS, and Framer Motion. It indexes curated artwork stored under `public/wallpapers/` into a static JSON manifest at build time and serves a responsive gallery with a fullscreen preview and download modal.

## Prerequisites

- Node.js 18+ (verified on Node v24.12.0)
- npm

## Quick Start

```powershell
# Install dependencies
npm install

# Optional: copy environment template if deploying under a custom subpath
Copy-Item .env.example .env

# Scan public/wallpapers and regenerate src/data/wallpaper-manifest.json
npm run generate:wallpapers

# Start the Vite development server
npm run dev
```

## Available Scripts

- `npm run dev` — start the Vite development server (`0.0.0.0`)
- `npm test` — run unit and manifest integrity tests using `node --test`
- `npm run generate:wallpapers` — scan `public/wallpapers/` and write `src/data/wallpaper-manifest.json`
- `npm run build` — automatically regenerate the wallpaper manifest (`prebuild`) and build the production bundle into `dist/`
- `npm run preview` — locally preview the production bundle (`0.0.0.0`)
- `npm run deploy` — publish `dist/` manually via `gh-pages` (CI also deploys pushes to `main` via `.github/workflows/deploy.yml`)

## Environment Configuration

Copy `.env.example` to `.env` when you need to override defaults:

- `VITE_BASE_PATH` — base URL path for Vite assets and routing (defaults to `/Komorebi_Archive/` for GitHub Pages)

## Project Structure

- `public/wallpapers/` — static wallpaper assets organized by collection (`hero/`, `sakura/`)
- `shared/` — constants and pure metadata helpers shared between build scripts and the frontend app
- `scripts/` — CLI script and modular generator building `src/data/wallpaper-manifest.json`
- `src/` — deployable React application source (`components/`, `data/`, `hooks/`, `layouts/`, `pages/`, `styles/`, `utils/`)
- `tests/` — automated unit and manifest integrity tests (`node --test`)
- `docs/` — architecture overview, flaw audit, and cleanup changelog

## Adding or Removing Wallpapers

1. Add or remove image files (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) under `public/wallpapers/`.
2. Run `npm run generate:wallpapers` (or `npm run build`, which triggers it via `prebuild`).
3. Run `npm test` to confirm the committed manifest matches `public/wallpapers/` with unique IDs.
