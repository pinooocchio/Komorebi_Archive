import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PREVIEW_PUBLIC_ROOT } from '../../shared/wallpaper-constants.js';
import {
  createWallpaperId,
  getCollectionFromPath,
  getFormatLabel,
  isFeaturedWallpaper,
  isSupportedWallpaperFile,
  isVideoFile,
  titleFromFileName
} from '../../shared/wallpaper-metadata.js';
import { analyzeAndBuildPreview } from './media-analyzer.mjs';

export async function collectWallpaperFiles(directoryPath, publicDir) {
  let entries = [];

  try {
    entries = await readdir(directoryPath, { withFileTypes: true });
  } catch {
    return [];
  }

  const sortedEntries = [...entries].sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const files = [];

  for (const entry of sortedEntries) {
    const fullPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectWallpaperFiles(fullPath, publicDir)));
      continue;
    }

    if (!entry.isFile() || !isSupportedWallpaperFile(entry.name)) {
      continue;
    }

    const relativePath = path.relative(publicDir, fullPath).replace(/\\/g, '/');
    files.push({
      fullPath,
      fileName: entry.name,
      relativePath
    });
  }

  return files;
}

async function pruneStalePreviews(directoryPath, validPreviewPaths) {
  let entries = [];

  try {
    entries = await readdir(directoryPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = path.join(directoryPath, entry.name);
    if (entry.isDirectory()) {
      await pruneStalePreviews(fullPath, validPreviewPaths);
      const remaining = await readdir(fullPath).catch(() => []);
      if (remaining.length === 0) {
        await rm(fullPath, { recursive: true, force: true });
      }
    } else if (entry.isFile() && !validPreviewPaths.has(path.resolve(fullPath))) {
      await rm(fullPath, { force: true });
    }
  }
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await worker(items[index], index);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => runWorker());
  await Promise.all(workers);
  return results;
}

async function readSeedMetadata(seedFile) {
  if (!seedFile) {
    return {};
  }

  try {
    const raw = await readFile(seedFile, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function generateManifestData({
  publicDir,
  wallpapersDir,
  previewsDir = path.join(publicDir, PREVIEW_PUBLIC_ROOT),
  seedFile = null,
  forcePreview = false,
  prunePreviews = true
}) {
  const files = await collectWallpaperFiles(wallpapersDir, publicDir);
  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath, 'en'));
  const seeds = await readSeedMetadata(seedFile);
  const validPreviewPaths = new Set();

  const manifest = await mapWithConcurrency(files, 4, async ({ fullPath, fileName, relativePath }) => {
    const id = createWallpaperId(relativePath);
    const collection = getCollectionFromPath(relativePath);
    const relativeInsideWallpapers = path.relative(wallpapersDir, fullPath);
    const previewFilePath = path.join(previewsDir, `${relativeInsideWallpapers}.webp`);
    validPreviewPaths.add(path.resolve(previewFilePath));
    const previewRelativePath = path.relative(publicDir, previewFilePath).replace(/\\/g, '/');
    const isVideo = isVideoFile(fileName);
    const inLiveFolder = collection === 'live';

    const mediaInfo = await analyzeAndBuildPreview({
      sourcePath: fullPath,
      previewPath: previewFilePath,
      isVideo,
      inLiveFolder,
      forcePreview
    });

    const seed = seeds[id] || seeds[relativePath] || {};
    const title = seed.title || titleFromFileName(fileName);

    return {
      id,
      fileName,
      title,
      collection,
      kind: seed.kind || mediaInfo.kind,
      format: getFormatLabel(fileName),
      src: relativePath,
      preview: previewRelativePath,
      alt: seed.alt || title,
      resolution: seed.resolution || mediaInfo.resolution,
      width: mediaInfo.width,
      height: mediaInfo.height,
      fps: seed.fps ?? mediaInfo.fps,
      bytes: mediaInfo.bytes,
      colors: Array.isArray(seed.colors) && seed.colors.length > 0 ? seed.colors : mediaInfo.colors,
      featured: typeof seed.featured === 'boolean' ? seed.featured : isFeaturedWallpaper(relativePath, fileName)
    };
  });

  if (prunePreviews) {
    await pruneStalePreviews(previewsDir, validPreviewPaths);
  }

  if (manifest.length > 0 && !manifest.some((item) => item.featured)) {
    manifest[0].featured = true;
  }

  return manifest;
}

export async function writeWallpaperManifest({
  publicDir,
  wallpapersDir,
  previewsDir = path.join(publicDir, PREVIEW_PUBLIC_ROOT),
  outputFile,
  seedFile = null,
  forcePreview = false,
  prunePreviews = true
}) {
  const manifest = await generateManifestData({
    publicDir,
    wallpapersDir,
    previewsDir,
    seedFile,
    forcePreview,
    prunePreviews
  });

  await mkdir(path.dirname(outputFile), { recursive: true });
  await writeFile(outputFile, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  return manifest;
}
