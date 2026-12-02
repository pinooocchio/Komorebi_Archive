import {
  FEATURED_NAME_PATTERN,
  HERO_WALLPAPER_PATH,
  IMAGE_EXTENSIONS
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

export function isFeaturedWallpaper(relativePath = '', fileName = '') {
  const normalizedPath = createWallpaperId(relativePath);
  return normalizedPath === HERO_WALLPAPER_PATH || FEATURED_NAME_PATTERN.test(fileName);
}
