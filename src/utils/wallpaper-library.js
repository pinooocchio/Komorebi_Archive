import { FEATURED_NAME_PATTERN, HERO_WALLPAPER_PATH } from '../../shared/wallpaper-constants.js';
import {
  createWallpaperId,
  formatCollectionLabel,
  getCollectionFromPath,
  getFormatLabel,
  isVideoFile,
  titleFromFileName
} from '../../shared/wallpaper-metadata.js';
import { resolvePublicPath } from './public-path.js';

export function normalizeWallpaper(item = {}, baseUrl) {
  const safeItem = item && typeof item === 'object' ? item : {};
  const fileName = safeItem.fileName || safeItem.filename || safeItem.name || '';
  const rawSrc = safeItem.src || safeItem.url || safeItem.path || '';
  const rawPreview = safeItem.preview || safeItem.previewUrl || '';
  const title = safeItem.title || titleFromFileName(fileName);
  const src = resolvePublicPath(rawSrc, baseUrl);
  const previewSrc = resolvePublicPath(rawPreview || rawSrc, baseUrl);
  const id = safeItem.id || createWallpaperId(rawSrc || fileName);
  const collection = safeItem.collection || getCollectionFromPath(rawSrc || id);
  const format = safeItem.format || getFormatLabel(fileName || rawSrc);
  const kind = safeItem.kind === 'live' || isVideoFile(fileName || rawSrc) ? 'live' : 'still';
  const width = Number.isFinite(safeItem.width) ? safeItem.width : null;
  const height = Number.isFinite(safeItem.height) ? safeItem.height : null;
  const resolution = safeItem.resolution || (width && height ? `${width}×${height}` : null);
  const fps = Number.isFinite(safeItem.fps) ? safeItem.fps : null;
  const bytes = Number.isFinite(safeItem.bytes) ? safeItem.bytes : null;
  const colors = Array.isArray(safeItem.colors) ? safeItem.colors.filter((c) => typeof c === 'string') : [];

  return {
    id,
    title,
    src,
    previewSrc,
    fileName,
    collection,
    collectionLabel: formatCollectionLabel(collection),
    kind,
    isVideo: isVideoFile(fileName || rawSrc),
    format,
    resolution,
    width,
    height,
    fps,
    bytes,
    colors,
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
    wallpapers.find((wallpaper) => wallpaper.collection === 'hero') ||
    wallpapers.find((wallpaper) => wallpaper.featured) ||
    wallpapers.find((wallpaper) => FEATURED_NAME_PATTERN.test(wallpaper.fileName || wallpaper.title || '')) ||
    wallpapers[0] ||
    null
  );
}

export function collectCollections(wallpapers = []) {
  const counts = new Map();

  for (const wallpaper of wallpapers) {
    const key = wallpaper.collection || 'archive';
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  return [...counts.entries()]
    .sort(([a], [b]) => {
      if (a === 'sakura') return -1;
      if (b === 'sakura') return 1;
      return a.localeCompare(b, 'en');
    })
    .map(([id, count]) => ({
      id,
      label: formatCollectionLabel(id),
      count
    }));
}

export function buildWallpaperLibrary(rawManifest, baseUrl) {
  const wallpapers = Array.isArray(rawManifest)
    ? rawManifest.map((item) => normalizeWallpaper(item, baseUrl))
    : [];

  const featuredWallpaper = selectFeaturedWallpaper(wallpapers, baseUrl);
  const collections = collectCollections(wallpapers);
  const liveCount = wallpapers.filter((item) => item.kind === 'live').length;
  const stillCount = wallpapers.length - liveCount;

  return {
    wallpapers,
    featuredWallpaper,
    collections,
    stats: {
      total: wallpapers.length,
      stillCount,
      liveCount,
      collectionCount: collections.length
    }
  };
}

export function filterWallpapers(wallpapers = [], { collection = 'all', kind = 'all', color = null, query = '', favoriteIds = [] } = {}) {
  const favoriteSet = favoriteIds instanceof Set ? favoriteIds : new Set(favoriteIds);
  const normalizedQuery = String(query || '').trim().toLocaleLowerCase();

  return wallpapers.filter((item) => {
    if (collection === 'saved') {
      if (!favoriteSet.has(item.id)) return false;
    } else if (collection !== 'all' && item.collection !== collection) {
      return false;
    }

    if (kind !== 'all' && item.kind !== kind) {
      return false;
    }

    if (color && !(item.colors || []).includes(color)) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = [
        item.title,
        item.fileName,
        item.format,
        item.kind,
        item.collectionLabel,
        item.resolution,
        ...(item.colors || [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function sortWallpapers(wallpapers = [], sortBy = 'featured') {
  const list = [...wallpapers];

  switch (sortBy) {
    case 'name-asc':
      return list.sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
    case 'resolution-desc':
      return list.sort((a, b) => (b.width || 0) * (b.height || 0) - (a.width || 0) * (a.height || 0));
    case 'size-desc':
      return list.sort((a, b) => (b.bytes || 0) - (a.bytes || 0));
    case 'featured':
    default:
      return list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}
