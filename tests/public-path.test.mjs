import test from 'node:test';
import assert from 'node:assert/strict';
import {
  encodePublicSegments,
  normalizeBasePath,
  resolvePublicPath
} from '../src/utils/public-path.js';

test('normalizeBasePath guarantees leading and trailing slashes', () => {
  assert.equal(normalizeBasePath('/Komorebi_Archive/'), '/Komorebi_Archive/');
  assert.equal(normalizeBasePath('Komorebi_Archive'), '/Komorebi_Archive/');
  assert.equal(normalizeBasePath('/'), '/');
});

test('encodePublicSegments encodes spaces and parentheses cleanly and idempotently', () => {
  assert.equal(encodePublicSegments('wallpapers/sakura/00004 (1).jpg'), 'wallpapers/sakura/00004%20(1).jpg');
  assert.equal(encodePublicSegments('wallpapers/sakura/00004%20(1).jpg'), 'wallpapers/sakura/00004%20(1).jpg');
});

test('resolvePublicPath resolves local paths, external URLs, and empty inputs', () => {
  assert.equal(resolvePublicPath('', '/Komorebi_Archive/'), '');
  assert.equal(resolvePublicPath('https://example.com/a.png', '/Komorebi_Archive/'), 'https://example.com/a.png');
  assert.equal(resolvePublicPath('data:image/png;base64,abc', '/Komorebi_Archive/'), 'data:image/png;base64,abc');
  assert.equal(
    resolvePublicPath('/wallpapers/hero/hero.png', '/Komorebi_Archive/'),
    '/Komorebi_Archive/wallpapers/hero/hero.png'
  );
  assert.equal(
    resolvePublicPath('/Komorebi_Archive/wallpapers/hero/hero.png', '/Komorebi_Archive/'),
    '/Komorebi_Archive/wallpapers/hero/hero.png'
  );
  assert.equal(resolvePublicPath('wallpapers/sakura/00004 (1).jpg'), '/Komorebi_Archive/wallpapers/sakura/00004%20(1).jpg');
});
