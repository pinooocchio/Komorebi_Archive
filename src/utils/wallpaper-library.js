import { FEATURED_NAME_PATTERN, HERO_WALLPAPER_PATH } from '../../shared/wallpaper-constants.js';
import { createWallpaperId, titleFromFileName } from '../../shared/wallpaper-metadata.js';
import { resolvePublicPath } from './public-path.js';

export function normalizeWallpaper(item = {}, baseUrl) {
  const safeItem = item && typeof item === 'object' ? item : {};
  const fileName = safeItem.fileName || safeItem.filename || safeItem.name || '';
  const rawSrc = safeItem.src || safeItem.url || safeItem.path || '';
  const title = safeItem.title || titleFromFileName(fileName);
  const src = resolvePublicPath(rawSrc, baseUrl);
  const id = safeItem.id || createWallpaperId(rawSrc || fileName);

  return {
    id,
    title,
    src,
    fileName,
    featured: Boolean(safeItem.featured),
    alt: safeItem.alt || title
  };
}

export function selectFeaturedWallpaper(wallpapers = [], baseUrl) {
  if (!Array.isArray(wallpapers) || wallpapers.length === 0) {
    return null;
  }

  const heroSrc = resolvePublicPath(HERO_WALLPAPER_PATH, baseUrl);

  return (
    wallpapers.find((wallpaper) => wallpaper.src === heroSrc) ||
    wallpapers.find((wallpaper) => wallpaper.featured) ||
    wallpapers.find((wallpaper) => FEATURED_NAME_PATTERN.test(wallpaper.fileName || wallpaper.title || '')) ||
    wallpapers[0] ||
    null
  );
}

export function buildWallpaperLibrary(rawManifest, baseUrl) {
  const wallpapers = Array.isArray(rawManifest)
    ? rawManifest.map((item) => normalizeWallpaper(item, baseUrl))
    : [];

  return {
    wallpapers,
    featuredWallpaper: selectFeaturedWallpaper(wallpapers, baseUrl)
  };
}
