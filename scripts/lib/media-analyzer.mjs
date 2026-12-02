import { execFile } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { WALLPAPER_COLORS } from '../../shared/wallpaper-constants.js';

// Disable libvips file-descriptor caching so generated previews are never locked on Windows.
sharp.cache(false);

const execFileAsync = promisify(execFile);
const VALID_COLOR_IDS = new Set(WALLPAPER_COLORS.map((color) => color.id));
const PREVIEW_WIDTH = 520;
const PREVIEW_HEIGHT = 325;

export function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let hue = 0;
  if (delta !== 0) {
    if (max === rn) {
      hue = ((gn - bn) / delta) % 6;
    } else if (max === gn) {
      hue = (bn - rn) / delta + 2;
    } else {
      hue = (rn - gn) / delta + 4;
    }
    hue *= 60;
    if (hue < 0) {
      hue += 360;
    }
  }

  const saturation = max === 0 ? 0 : delta / max;
  return { h: hue, s: saturation, v: max };
}

export function classifyPixelColor(r, g, b) {
  const { h, s, v } = rgbToHsv(r, g, b);

  if (v < 0.22) {
    return 'black';
  }

  if (s < 0.16) {
    if (v > 0.78) {
      return 'white';
    }
    return v < 0.48 ? 'black' : 'white';
  }

  if (h < 15 || h >= 345) {
    return v > 0.72 && s < 0.52 ? 'pink' : 'red';
  }
  if (h < 42) {
    return 'orange';
  }
  if (h < 68) {
    return 'yellow';
  }
  if (h < 165) {
    return 'green';
  }
  if (h < 252) {
    return 'blue';
  }
  if (h < 295) {
    return 'purple';
  }
  return 'pink';
}

export function extractDominantColors(rawRgbBuffer, maxColors = 3) {
  if (!rawRgbBuffer || rawRgbBuffer.length < 3) {
    return [];
  }

  const counts = new Map();
  let totalPixels = 0;

  for (let i = 0; i + 2 < rawRgbBuffer.length; i += 3) {
    const bucket = classifyPixelColor(rawRgbBuffer[i], rawRgbBuffer[i + 1], rawRgbBuffer[i + 2]);
    counts.set(bucket, (counts.get(bucket) || 0) + 1);
    totalPixels += 1;
  }

  if (totalPixels === 0) {
    return [];
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const selected = [];

  for (const [colorId, count] of sorted) {
    if (!VALID_COLOR_IDS.has(colorId)) {
      continue;
    }
    if (selected.length === 0 || count / totalPixels >= 0.14) {
      selected.push(colorId);
    }
    if (selected.length >= maxColors) {
      break;
    }
  }

  return selected;
}

export async function createPlaceholderPreviewBuffer(badgeText = 'SCENE') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PREVIEW_WIDTH}" height="${PREVIEW_HEIGHT}" viewBox="0 0 ${PREVIEW_WIDTH} ${PREVIEW_HEIGHT}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#191624"/>
        <stop offset="100%" stop-color="#100e17"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)"/>
    <rect x="200" y="102" width="120" height="84" rx="16" fill="none" stroke="#f3b6cc" stroke-opacity="0.45" stroke-width="3"/>
    <circle cx="232" cy="128" r="8" fill="#f3b6cc" fill-opacity="0.65"/>
    <path d="M214 170 L246 138 L266 158 L280 144 L306 170 Z" fill="#f3b6cc" fill-opacity="0.32"/>
    <text x="260" y="220" text-anchor="middle" fill="#a89cb4" font-family="sans-serif" font-size="13" letter-spacing="3">${badgeText}</text>
  </svg>`;

  return sharp(Buffer.from(svg)).webp({ quality: 80 }).toBuffer();
}

export async function probeVideoMetadata(filePath) {
  try {
    const { stdout } = await execFileAsync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=width,height,avg_frame_rate,r_frame_rate',
        '-of',
        'json',
        filePath
      ],
      { timeout: 10000 }
    );

    const parsed = JSON.parse(stdout);
    const stream = parsed?.streams?.[0];
    if (!stream) {
      return { width: null, height: null, fps: null };
    }

    const width = Number.isFinite(stream.width) ? stream.width : null;
    const height = Number.isFinite(stream.height) ? stream.height : null;
    const rate = stream.avg_frame_rate || stream.r_frame_rate || '0/1';
    const [num, den] = String(rate).split('/').map(Number);
    const fps = num > 0 && den > 0 ? Math.round(num / den) : null;

    return { width, height, fps };
  } catch {
    return { width: null, height: null, fps: null };
  }
}

async function extractVideoFrameBuffer(filePath) {
  for (const seekSeconds of ['1', '0']) {
    try {
      const { stdout } = await execFileAsync(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-ss',
          seekSeconds,
          '-i',
          filePath,
          '-frames:v',
          '1',
          '-f',
          'image2pipe',
          '-vcodec',
          'png',
          'pipe:1'
        ],
        { encoding: 'buffer', maxBuffer: 16 * 1024 * 1024, timeout: 15000 }
      );

      if (stdout && stdout.length > 0) {
        return stdout;
      }
    } catch {
      // Try fallback seek time or SVG placeholder
    }
  }

  return null;
}

async function isPreviewFresh(sourceStat, previewPath) {
  try {
    const previewStat = await stat(previewPath);
    return previewStat.isFile() && previewStat.size > 0 && previewStat.mtimeMs >= sourceStat.mtimeMs;
  } catch {
    return false;
  }
}

async function colorsFromBuffer(inputBuffer) {
  const { data } = await sharp(inputBuffer, { limitInputPixels: false })
    .rotate()
    .resize(16, 16, { fit: 'cover' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  return extractDominantColors(data);
}

export async function analyzeAndBuildPreview({ sourcePath, previewPath, isVideo, inLiveFolder, forcePreview = false }) {
  const sourceStat = await stat(sourcePath);
  const bytes = sourceStat.size;
  const previewIsFresh = !forcePreview && (await isPreviewFresh(sourceStat, previewPath));

  await mkdir(path.dirname(previewPath), { recursive: true });

  if (isVideo) {
    const { width, height, fps } = await probeVideoMetadata(sourcePath);
    let previewBuffer = null;

    if (previewIsFresh) {
      previewBuffer = await readFile(previewPath);
    } else {
      const frameBuffer = await extractVideoFrameBuffer(sourcePath);
      if (frameBuffer) {
        previewBuffer = await sharp(frameBuffer)
          .resize(PREVIEW_WIDTH, PREVIEW_HEIGHT, { fit: 'cover', position: 'centre' })
          .webp({ quality: 80 })
          .toBuffer();
      } else {
        previewBuffer = await createPlaceholderPreviewBuffer('LIVE SCENE');
      }
      await writeFile(previewPath, previewBuffer);
    }

    let colors = [];
    try {
      colors = await colorsFromBuffer(previewBuffer);
    } catch {
      colors = [];
    }

    return {
      kind: 'live',
      width,
      height,
      resolution: width && height ? `${width}×${height}` : null,
      fps,
      bytes,
      colors
    };
  }

  const sourceBuffer = await readFile(sourcePath);
  const metadata = await sharp(sourceBuffer, { animated: false, limitInputPixels: false }).metadata();
  const isOrientedRotated = (metadata.orientation || 1) >= 5;
  const width = isOrientedRotated ? metadata.height || null : metadata.width || null;
  const height = isOrientedRotated ? metadata.width || null : metadata.height || null;
  const isAnimated = (metadata.pages || 1) > 1;
  const kind = inLiveFolder || isAnimated ? 'live' : 'still';

  let colors = [];
  try {
    colors = await colorsFromBuffer(sourceBuffer);
  } catch {
    colors = [];
  }

  if (!previewIsFresh) {
    let previewBuffer;
    try {
      previewBuffer = await sharp(sourceBuffer, { limitInputPixels: false })
        .rotate()
        .resize(PREVIEW_WIDTH, PREVIEW_HEIGHT, { fit: 'cover', position: 'centre' })
        .webp({ quality: 78 })
        .toBuffer();
    } catch {
      previewBuffer = await createPlaceholderPreviewBuffer('WALLPAPER');
    }
    await writeFile(previewPath, previewBuffer);
  }

  return {
    kind,
    width,
    height,
    resolution: width && height ? `${width}×${height}` : null,
    fps: null,
    bytes,
    colors
  };
}
