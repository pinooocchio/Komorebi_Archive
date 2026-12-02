import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWallpaperId,
  formatBytes,
  formatCollectionLabel,
  getCollectionFromPath,
  getFileExtension,
  getFormatLabel,
  isFeaturedWallpaper,
  isImageFile,
  isSupportedWallpaperFile,
  isVideoFile,
  titleFromFileName
} from '../shared/wallpaper-metadata.js';
import { readFavorites, writeFavorites } from '../src/utils/favorites-storage.js';
import {
  buildWallpaperLibrary,
  filterWallpapers,
  normalizeWallpaper,
  selectFeaturedWallpaper,
  sortWallpapers
} from '../src/utils/wallpaper-library.js';

test('extension and media type helpers distinguish images, videos, and invalid filenames', () => {
  assert.equal(getFileExtension('sakura.JPG'), '.jpg');
  assert.equal(getFileExtension('README'), '');
  assert.equal(getFileExtension('.DS_Store'), '');

  assert.equal(isImageFile('hero.png'), true);
  assert.equal(isImageFile('loop.gif'), true);
  assert.equal(isVideoFile('loop.mp4'), true);
  assert.equal(isVideoFile('scene.WEBM'), true);
  assert.equal(isSupportedWallpaperFile('scene.mp4'), true);
  assert.equal(isSupportedWallpaperFile('notes.txt'), false);
  assert.equal(getFormatLabel('frame.webp'), 'WEBP');
});

test('collection, title, ID, and byte formatting helpers handle messy inputs', () => {
  assert.equal(titleFromFileName('tokyo_streets.jpg'), 'Tokyo Streets');
  assert.equal(titleFromFileName('00004 (1).jpg'), '00004 (1)');
  assert.equal(titleFromFileName(undefined), '');

  assert.equal(getCollectionFromPath('wallpapers/sakura/00001.jpg'), 'sakura');
  assert.equal(getCollectionFromPath('wallpapers/live-scenes/rain.mp4'), 'live-scenes');
  assert.equal(formatCollectionLabel('live-scenes'), 'Live Scenes');

  assert.notEqual(
    createWallpaperId('wallpapers/sakura/00035.jpg'),
    createWallpaperId('wallpapers/sakura/00035.png')
  );
  assert.equal(isFeaturedWallpaper('wallpapers/hero/hero.png', 'hero.png'), true);
  assert.equal(formatBytes(15473734), '14.8 MB');
  assert.equal(formatBytes(678116), '662.2 KB');
  assert.equal(formatBytes(0), '');
});

test('normalizeWallpaper, filterWallpapers, and sortWallpapers behave accurately', () => {
  const sampleManifest = [
    {
      id: 'wallpapers/hero/hero.png',
      fileName: 'hero.png',
      title: 'Hero',
      collection: 'hero',
      kind: 'still',
      format: 'PNG',
      src: 'wallpapers/hero/hero.png',
      preview: 'previews/hero/hero.png.webp',
      width: 1625,
      height: 968,
      bytes: 2000000,
      colors: ['red', 'black'],
      featured: true
    },
    {
      id: 'wallpapers/live/rain.mp4',
      fileName: 'rain.mp4',
      title: 'Night Rain',
      collection: 'live',
      kind: 'live',
      format: 'MP4',
      src: 'wallpapers/live/rain.mp4',
      preview: 'previews/live/rain.mp4.webp',
      width: 3840,
      height: 2160,
      fps: 60,
      bytes: 18000000,
      colors: ['blue', 'black'],
      featured: false
    },
    {
      id: 'wallpapers/sakura/blossom.jpg',
      fileName: 'blossom.jpg',
      title: 'Blossom Path',
      collection: 'sakura',
      kind: 'still',
      format: 'JPG',
      src: 'wallpapers/sakura/blossom.jpg',
      preview: 'previews/sakura/blossom.jpg.webp',
      width: 1920,
      height: 1080,
      bytes: 900000,
      colors: ['pink', 'white'],
      featured: false
    }
  ];

  const library = buildWallpaperLibrary(sampleManifest, '/Komorebi_Archive/');
  assert.equal(library.stats.total, 3);
  assert.equal(library.stats.stillCount, 2);
  assert.equal(library.stats.liveCount, 1);
  assert.equal(library.featuredWallpaper.id, 'wallpapers/hero/hero.png');

  assert.equal(filterWallpapers(library.wallpapers, { kind: 'live' }).length, 1);
  assert.equal(filterWallpapers(library.wallpapers, { color: 'pink' }).length, 1);
  assert.equal(filterWallpapers(library.wallpapers, { query: '3840' })[0].id, 'wallpapers/live/rain.mp4');
  assert.equal(
    filterWallpapers(library.wallpapers, {
      collection: 'saved',
      favoriteIds: new Set(['wallpapers/sakura/blossom.jpg'])
    }).length,
    1
  );

  const byResolution = sortWallpapers(library.wallpapers, 'resolution-desc');
  assert.equal(byResolution[0].id, 'wallpapers/live/rain.mp4');

  const byName = sortWallpapers(library.wallpapers, 'name-asc');
  assert.equal(byName[0].title, 'Blossom Path');

  const emptyNormalized = normalizeWallpaper(null, '/');
  assert.equal(emptyNormalized.src, '');
  assert.equal(selectFeaturedWallpaper([], '/'), null);
});

test('favorites storage safely guards corrupt JSON and failing storage writes', () => {
  const corruptStorage = {
    getItem: () => '{"not":"an-array"}',
    setItem: () => {
      throw new Error('QuotaExceededError');
    }
  };

  assert.deepEqual(readFavorites(corruptStorage), []);
  assert.equal(writeFavorites(['a'], corruptStorage), false);

  let stored = null;
  const mockStorage = {
    getItem: () => stored,
    setItem: (_k, value) => {
      stored = value;
    }
  };
  assert.equal(writeFavorites(['wallpapers/hero/hero.png'], mockStorage), true);
  assert.deepEqual(readFavorites(mockStorage), ['wallpapers/hero/hero.png']);
});
