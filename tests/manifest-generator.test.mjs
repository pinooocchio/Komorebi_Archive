import test from 'node:test';
import assert from 'node:assert/strict';
import { access, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PREVIEW_PUBLIC_ROOT, WALLPAPER_PUBLIC_ROOT } from '../shared/wallpaper-constants.js';
import { classifyPixelColor, extractDominantColors } from '../scripts/lib/media-analyzer.mjs';
import { generateManifestData } from '../scripts/lib/manifest-generator.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('classifyPixelColor and extractDominantColors identify mood colors accurately', () => {
  assert.equal(classifyPixelColor(15, 14, 18), 'black');
  assert.equal(classifyPixelColor(245, 245, 248), 'white');
  assert.equal(classifyPixelColor(40, 120, 235), 'blue');
  assert.equal(classifyPixelColor(240, 150, 185), 'pink');

  const blueAndPink = Buffer.from([
    40, 120, 235,
    40, 120, 235,
    240, 150, 185,
    240, 150, 185
  ]);
  assert.deepEqual(extractDominantColors(blueAndPink), ['blue', 'pink']);
});

test('generateManifestData extracts image dimensions, builds WebP previews, and classifies live video/GIF', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'komorebi-manifest-'));

  try {
    const publicDir = path.join(tempRoot, 'public');
    const wallpapersDir = path.join(publicDir, 'wallpapers');
    const previewsDir = path.join(publicDir, 'previews');
    const sakuraDir = path.join(wallpapersDir, 'sakura');
    const liveDir = path.join(wallpapersDir, 'live');
    const heroDir = path.join(wallpapersDir, 'hero');

    await mkdir(sakuraDir, { recursive: true });
    await mkdir(liveDir, { recursive: true });
    await mkdir(heroDir, { recursive: true });

    await sharp({
      create: { width: 800, height: 450, channels: 3, background: { r: 65, g: 130, b: 230 } }
    })
      .jpeg()
      .toFile(path.join(sakuraDir, '00035.jpg'));

    await sharp({
      create: { width: 640, height: 360, channels: 3, background: { r: 240, g: 150, b: 185 } }
    })
      .png()
      .toFile(path.join(sakuraDir, '00035.png'));

    await sharp({
      create: { width: 1280, height: 720, channels: 3, background: { r: 210, g: 50, b: 60 } }
    })
      .png()
      .toFile(path.join(heroDir, 'hero.png'));

    await writeFile(path.join(liveDir, 'rain-loop.mp4'), 'mock-video-bytes');
    await writeFile(path.join(sakuraDir, 'notes.txt'), 'ignore me');
    await mkdir(path.join(previewsDir, 'sakura'), { recursive: true });
    await writeFile(path.join(previewsDir, 'sakura', 'stale-old-preview.webp'), 'stale');

    const manifest = await generateManifestData({ publicDir, wallpapersDir, previewsDir });

    await assert.rejects(() => access(path.join(previewsDir, 'sakura', 'stale-old-preview.webp')));

    assert.equal(manifest.length, 4);
    assert.deepEqual(
      manifest.map((item) => item.id),
      [
        'wallpapers/hero/hero.png',
        'wallpapers/live/rain-loop.mp4',
        'wallpapers/sakura/00035.jpg',
        'wallpapers/sakura/00035.png'
      ]
    );

    const hero = manifest[0];
    assert.equal(hero.featured, true);
    assert.equal(hero.kind, 'still');
    assert.equal(hero.resolution, '1280×720');
    assert.equal(hero.collection, 'hero');

    const live = manifest[1];
    assert.equal(live.kind, 'live');
    assert.equal(live.format, 'MP4');
    await access(path.join(publicDir, live.preview));

    const jpgItem = manifest[2];
    const pngItem = manifest[3];
    assert.equal(jpgItem.resolution, '800×450');
    assert.ok(jpgItem.colors.includes('blue'));
    assert.ok(pngItem.colors.includes('pink'));
    assert.notEqual(jpgItem.preview, pngItem.preview);
    await access(path.join(publicDir, jpgItem.preview));
    await access(path.join(publicDir, pngItem.preview));
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test('committed wallpaper-manifest.json matches public/wallpapers and all previews exist', async () => {
  const publicDir = path.join(projectRoot, 'public');
  const wallpapersDir = path.join(publicDir, WALLPAPER_PUBLIC_ROOT);
  const previewsDir = path.join(publicDir, PREVIEW_PUBLIC_ROOT);
  const manifestPath = path.join(projectRoot, 'src', 'data', 'wallpaper-manifest.json');

  const expected = await generateManifestData({ publicDir, wallpapersDir, previewsDir });
  const actual = JSON.parse(await readFile(manifestPath, 'utf8'));

  assert.deepEqual(actual, expected);
  assert.equal(new Set(actual.map((item) => item.id)).size, actual.length);

  for (const item of actual) {
    await access(path.join(publicDir, item.preview));
    assert.ok(item.width > 0 && item.height > 0, `Missing dimensions for ${item.id}`);
    assert.ok(item.colors.length > 0, `Missing colors for ${item.id}`);
  }
});
