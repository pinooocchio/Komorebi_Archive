import { FAVORITES_STORAGE_KEY } from '../../shared/wallpaper-constants.js';

export function readFavorites(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage) {
    return [];
  }

  try {
    const raw = storage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function writeFavorites(favorites, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  if (!storage || !Array.isArray(favorites)) {
    return false;
  }

  try {
    storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    return true;
  } catch {
    return false;
  }
}
