import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WALLPAPER_PUBLIC_ROOT } from '../shared/wallpaper-constants.js';
import { writeWallpaperManifest } from './lib/manifest-generator.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const wallpapersDir = path.join(publicDir, WALLPAPER_PUBLIC_ROOT);
const outputFile = path.join(root, 'src', 'data', 'wallpaper-manifest.json');

const manifest = await writeWallpaperManifest({
  publicDir,
  wallpapersDir,
  outputFile
});

console.log(`Generated wallpaper manifest (${manifest.length} entries) at ${path.relative(root, outputFile)}`);
