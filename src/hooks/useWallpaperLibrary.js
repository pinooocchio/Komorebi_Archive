import { useCallback, useEffect, useMemo, useState } from 'react';
import rawManifest from '../data/wallpaper-manifest.json';
import { readFavorites, writeFavorites } from '../utils/favorites-storage';
import { buildWallpaperLibrary } from '../utils/wallpaper-library';

export function useWallpaperLibrary() {
  const library = useMemo(() => buildWallpaperLibrary(rawManifest), []);
  const [favoriteIds, setFavoriteIds] = useState(() => readFavorites());

  useEffect(() => {
    writeFavorites(favoriteIds);
  }, [favoriteIds]);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const toggleFavorite = useCallback((wallpaperId) => {
    if (!wallpaperId) return;
    setFavoriteIds((current) =>
      current.includes(wallpaperId) ? current.filter((id) => id !== wallpaperId) : [...current, wallpaperId]
    );
  }, []);

  const isFavorite = useCallback((wallpaperId) => favoriteSet.has(wallpaperId), [favoriteSet]);

  return {
    ...library,
    favoriteIds,
    favoriteSet,
    favoriteCount: favoriteIds.length,
    toggleFavorite,
    isFavorite
  };
}
