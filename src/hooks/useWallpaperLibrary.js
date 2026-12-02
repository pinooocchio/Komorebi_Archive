import { useMemo } from 'react';
import rawManifest from '../data/wallpaper-manifest.json';
import { buildWallpaperLibrary } from '../utils/wallpaper-library';

export function useWallpaperLibrary() {
  return useMemo(() => buildWallpaperLibrary(rawManifest), []);
}
