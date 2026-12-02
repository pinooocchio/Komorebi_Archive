import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { generateManifestData } from '../scripts/lib/manifest-generator.mjs';

test('generateManifestData skips non-images, sorts deterministically, and avoids ID collisions', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'komorebi-manifest-'));

  try {
    const publicDir = path.join(tempRoot, 'public');
    const wallpapersDir = path.join(publicDir, 'wallpapers');
    const sakuraDir = path.join(wallpapersDir, 'sakura');
    const heroDir = path.join(wallpapersDir, 'hero');

    await mkdir(sakuraDir, { recursive: true });
    await mkdir(heroDir, { recursive: true });

    await writeFile(path.join(sakuraDir, '00035.png'), 'png');
    await writeFile(path.join(sakuraDir, '00035.jpg'), 'jpg');
    await writeFile(path.join(sakuraDir, '00004 (1).jpg'), 'space');
    await writeFile(path.join(sakuraDir, 'notes.txt'), 'ignore me');
    await writeFile(path.join(sakuraDir, '.DS_Store'), 'ignore me');
    await writeFile(path.join(heroDir, 'hero.png'), 'hero');

    const manifest = await generateManifestData({ publicDir, wallpapersDir });

    assert.equal(manifest.length, 4);
    assert.deepEqual(
      manifest.map((item) => item.id),
      [
        'wallpapers/hero/hero.png',
        'wallpapers/sakura/00004 (1).jpg',
        'wallpapers/sakura/00035.jpg',
        'wallpapers/sakura/00035.png'
      ]
    );
    assert.equal(manifest[0].featured, true);
    assert.equal(manifest[1].featured, false);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test('generateManifestData falls back to featuring first item when no hero exists', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'komorebi-manifest-fallback-'));

  try {
    const publicDir = path.join(tempRoot, 'public');
    const wallpapersDir = path.join(publicDir, 'wallpapers', 'sakura');
    await mkdir(wallpapersDir, { recursive: true });
    await writeFile(path.join(wallpapersDir, 'alpha.jpg'), 'a');
    await writeFile(path.join(wallpapersDir, 'beta.jpg'), 'b');

    const manifest = await generateManifestData({
      publicDir,
      wallpapersDir: path.join(publicDir, 'wallpapers')
    });

    assert.equal(manifest.length, 2);
    assert.equal(manifest[0].featured, true);
    assert.equal(manifest[1].featured, false);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});
