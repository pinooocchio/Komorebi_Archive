export const DEFAULT_BASE_PATH = '/Komorebi_Archive/';
export const WALLPAPER_PUBLIC_ROOT = 'wallpapers';
export const PREVIEW_PUBLIC_ROOT = 'previews';
export const HERO_WALLPAPER_PATH = 'wallpapers/hero/kyoto-sakura-pagoda.png';
export const FAVORITES_STORAGE_KEY = 'komorebi-archive:favorites';
export const PAGE_SIZE = 24;

export const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);
export const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov', '.mkv', '.avi']);
export const SUPPORTED_MEDIA_EXTENSIONS = new Set([...IMAGE_EXTENSIONS, ...VIDEO_EXTENSIONS]);
export const FEATURED_NAME_PATTERN = /hero|reference|sakura-spring|kyoto/i;

export const WALLPAPER_COLORS = [
  { id: 'red', label: 'Crimson', hex: '#ef5350' },
  { id: 'orange', label: 'Amber', hex: '#ff9f43' },
  { id: 'yellow', label: 'Gold', hex: '#f8d44e' },
  { id: 'green', label: 'Matcha', hex: '#53b66d' },
  { id: 'blue', label: 'Indigo', hex: '#4e9ee9' },
  { id: 'purple', label: 'Wisteria', hex: '#9b72cf' },
  { id: 'pink', label: 'Sakura', hex: '#f28ab2' },
  { id: 'white', label: 'Mist', hex: '#f3eff2' },
  { id: 'black', label: 'Obsidian', hex: '#24212a' }
];

export const WALLPAPER_COLOR_MAP = Object.fromEntries(WALLPAPER_COLORS.map((color) => [color.id, color]));
