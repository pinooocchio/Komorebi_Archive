import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  createWallpaperId,
  isFeaturedWallpaper,
  isImageFile,
  titleFromFileName
} from '../../shared/wallpaper-metadata.js';

export async function collectWallpapers(directoryPath, publicDir) {
  let entries = [];

  try {
    entries = await readdir(directoryPath, { withFileTypes: true });
  } catch {
    return [];
  }

  const sortedEntries = [...entries].sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const wallpapers = [];

  for (const entry of sortedEntries) {
    const fullPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      wallpapers.push(...(await collectWallpapers(fullPath, publicDir)));
      continue;
    }

    if (!entry.isFile() || !isImageFile(entry.name)) {
      continue;
    }

    const relativePath = path.relative(publicDir, fullPath).replace(/\\/g, '/');
    const title = titleFromFileName(entry.name);

    wallpapers.push({
      id: createWallpaperId(relativePath),
      fileName: entry.name,
      title,
      src: relativePath,
      alt: title,
      featured: isFeaturedWallpaper(relativePath, entry.name)
    });
  }

  return wallpapers;
}

export async function generateManifestData({ publicDir, wallpapersDir }) {
  const manifest = await collectWallpapers(wallpapersDir, publicDir);
  manifest.sort((a, b) => a.src.localeCompare(b.src, 'en'));

  if (manifest.length > 0 && !manifest.some((item) => item.featured)) {
    manifest[0].featured = true;
  }

  return manifest;
}

export async function writeWallpaperManifest({ publicDir, wallpapersDir, outputFile }) {
  const manifest = await generateManifestData({ publicDir, wallpapersDir });
  await mkdir(path.dirname(outputFile), { recursive: true });
  await writeFile(outputFile, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  return manifest;
}
