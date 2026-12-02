import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWallpaperId,
  getFileExtension,
  isFeaturedWallpaper,
  isImageFile,
  titleFromFileName
} from '../shared/wallpaper-metadata.js';
import {
  buildWallpaperLibrary,
  normalizeWallpaper,
  selectFeaturedWallpaper
} from '../src/utils/wallpaper-library.js';

test('getFileExtension and isImageFile handle valid, uppercase, and extensionless names', () => {
  assert.equal(getFileExtension('sakura.JPG'), '.jpg');
  assert.equal(getFileExtension('README'), '');
  assert.equal(getFileExtension('.DS_Store'), '');
  assert.equal(isImageFile('hero.png'), true);
  assert.equal(isImageFile('frame.WEBP'), true);
  assert.equal(isImageFile('notes.txt'), false);
  assert.equal(isImageFile('noextensionpng'), false);
  assert.equal(isImageFile(null), false);
});

test('titleFromFileName formats separators consistently and guards empty inputs', () => {
  assert.equal(titleFromFileName('tokyo_streets.jpg'), 'Tokyo Streets');
  assert.equal(titleFromFileName('rain--dark__1.png'), 'Rain Dark 1');
  assert.equal(titleFromFileName('00004 (1).jpg'), '00004 (1)');
  assert.equal(titleFromFileName(''), '');
  assert.equal(titleFromFileName(undefined), '');
});

test('createWallpaperId preserves extensions to avoid same-stem collisions', () => {
  const jpgId = createWallpaperId('wallpapers/sakura/00035.jpg');
  const pngId = createWallpaperId('wallpapers/sakura/00035.png');

  assert.notEqual(jpgId, pngId);
  assert.equal(jpgId, 'wallpapers/sakura/00035.jpg');
  assert.equal(pngId, 'wallpapers/sakura/00035.png');
});

test('isFeaturedWallpaper matches dedicated hero and keyword filenames', () => {
  assert.equal(isFeaturedWallpaper('wallpapers/hero/hero.png', 'hero.png'), true);
  assert.equal(isFeaturedWallpaper('wallpapers/sakura/kyoto-evening.jpg', 'kyoto-evening.jpg'), true);
  assert.equal(isFeaturedWallpaper('wallpapers/sakura/00001.jpg', '00001.jpg'), false);
});

test('normalizeWallpaper and selectFeaturedWallpaper handle messy manifest inputs safely', () => {
  const normalized = normalizeWallpaper({ filename: '00004 (1).jpg', path: 'wallpapers/sakura/00004 (1).jpg' }, '/Komorebi_Archive/');
  assert.equal(normalized.fileName, '00004 (1).jpg');
  assert.equal(normalized.title, '00004 (1)');
  assert.equal(normalized.src, '/Komorebi_Archive/wallpapers/sakura/00004%20(1).jpg');

  const emptyNormalized = normalizeWallpaper(null, '/');
  assert.equal(emptyNormalized.src, '');
  assert.equal(emptyNormalized.title, '');

  const library = buildWallpaperLibrary(
    [
      { id: '1', fileName: '00001.jpg', src: 'wallpapers/sakura/00001.jpg', featured: false },
      { id: '2', fileName: 'hero.png', src: 'wallpapers/hero/hero.png', featured: false }
    ],
    '/Komorebi_Archive/'
  );
  assert.equal(library.featuredWallpaper.id, '2');
  assert.equal(selectFeaturedWallpaper([], '/'), null);
});
