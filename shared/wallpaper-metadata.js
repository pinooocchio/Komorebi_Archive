import {
  FEATURED_NAME_PATTERN,
  HERO_WALLPAPER_PATH,
  IMAGE_EXTENSIONS,
  SUPPORTED_MEDIA_EXTENSIONS,
  VIDEO_EXTENSIONS,
  WALLPAPER_PUBLIC_ROOT
} from './wallpaper-constants.js';

export function getFileExtension(fileName = '') {
  if (typeof fileName !== 'string') {
    return '';
  }

  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex <= 0) {
    return '';
  }

  return fileName.slice(dotIndex).toLowerCase();
}

export function isImageFile(fileName = '') {
  return IMAGE_EXTENSIONS.has(getFileExtension(fileName));
}

export function isVideoFile(fileName = '') {
  return VIDEO_EXTENSIONS.has(getFileExtension(fileName));
}

export function isSupportedWallpaperFile(fileName = '') {
  return SUPPORTED_MEDIA_EXTENSIONS.has(getFileExtension(fileName));
}

export function getFormatLabel(fileName = '') {
  const ext = getFileExtension(fileName);
  return ext ? ext.slice(1).toUpperCase() : '';
}

export function titleFromFileName(fileName = '') {
  if (typeof fileName !== 'string' || !fileName.trim()) {
    return '';
  }

  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function createWallpaperId(relativePath = '') {
  return String(relativePath)
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .toLowerCase();
}

export function getCollectionFromPath(relativePath = '') {
  const normalized = createWallpaperId(relativePath);
  const parts = normalized.split('/').filter(Boolean);
  const startIndex = parts[0] === WALLPAPER_PUBLIC_ROOT ? 1 : 0;
  return parts.length > startIndex + 1 ? parts[startIndex] : 'archive';
}

export function formatCollectionLabel(collection = '') {
  if (!collection || typeof collection !== 'string') {
    return 'Archive';
  }

  return collection
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function isFeaturedWallpaper(relativePath = '', fileName = '') {
  const normalizedPath = createWallpaperId(relativePath);
  return (
    normalizedPath === HERO_WALLPAPER_PATH ||
    getCollectionFromPath(normalizedPath) === 'hero' ||
    FEATURED_NAME_PATTERN.test(fileName)
  );
}

export function formatBytes(bytes) {
  const numeric = Number(bytes);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return '';
  }

  if (numeric < 1024) {
    return `${numeric} B`;
  }
  if (numeric < 1024 * 1024) {
    return `${Math.round(numeric / 102.4) / 10} KB`;
  }
  return `${(numeric / (1024 * 1024)).toFixed(1)} MB`;
}
