import { useEffect, useState } from 'react';
import { WALLPAPER_COLOR_MAP } from '../../shared/wallpaper-constants.js';
import { formatBytes } from '../../shared/wallpaper-metadata.js';
import { HeartIcon, PlayBadgeIcon, StillBadgeIcon } from './Icons';

export function WallpaperCard({ wallpaper, isFavorite, onOpen, onToggleFavorite }) {
  const [imageSrc, setImageSrc] = useState(wallpaper.previewSrc || wallpaper.src || '');
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImageSrc(wallpaper.previewSrc || wallpaper.src || '');
    setHasError(false);
  }, [wallpaper.previewSrc, wallpaper.src]);

  function handleImageError() {
    if (wallpaper.src && imageSrc !== wallpaper.src) {
      setImageSrc(wallpaper.src);
      return;
    }
    setHasError(true);
  }

  const sizeLabel = formatBytes(wallpaper.bytes);
  const metaParts = [
    wallpaper.resolution,
    wallpaper.fps ? `${wallpaper.fps} FPS` : sizeLabel
  ].filter(Boolean);

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-[15px] border border-white/[0.08] bg-card transition duration-200 hover:-translate-y-1 hover:border-sakura-300/45 hover:shadow-cardHover">
      <button
        type="button"
        onClick={() => onOpen(wallpaper)}
        aria-label={`Preview ${wallpaper.title || 'wallpaper'}`}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sakura-300"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1b1826]">
          {imageSrc && !hasError ? (
            <img
              src={imageSrc}
              alt=""
              loading="lazy"
              decoding="async"
              onError={handleImageError}
              className="block h-full w-full object-cover transition duration-500 group-hover:scale-[1.045]"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-[#191624] text-xs font-medium text-muted">
              {wallpaper.format || 'SCENE'}
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[45%] bg-gradient-to-t from-[#09080e]/65 to-transparent" />

          <span
            className={`absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-[7px] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider backdrop-blur-md ${
              wallpaper.kind === 'live'
                ? 'bg-[#2a1926]/85 text-sakura-300 ring-1 ring-sakura-300/30'
                : 'bg-[#0c0b11]/75 text-[#efeaf5]'
            }`}
          >
            {wallpaper.kind === 'live' ? (
              <PlayBadgeIcon className="h-2.5 w-2.5" />
            ) : (
              <StillBadgeIcon className="h-2.5 w-2.5" />
            )}
            <span>{wallpaper.kind === 'live' ? 'Live' : 'Still'}</span>
          </span>

          {wallpaper.format ? (
            <span className="absolute right-2.5 top-2.5 z-10 rounded-[7px] bg-[#0c0b11]/75 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#efeaf5] backdrop-blur-md">
              {wallpaper.format}
            </span>
          ) : null}
        </div>

        <div className="px-3 pb-3.5 pt-3">
          <h2 className="truncate pr-9 text-xs font-semibold text-paper" title={wallpaper.title}>
            {wallpaper.title}
          </h2>

          <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] text-muted">
            <span className="truncate">{metaParts.join(' · ') || wallpaper.collectionLabel}</span>

            {wallpaper.colors?.length > 0 ? (
              <span className="flex shrink-0 items-center gap-1" aria-label={`Colors: ${wallpaper.colors.join(', ')}`}>
                {wallpaper.colors.slice(0, 4).map((colorId) => {
                  const color = WALLPAPER_COLOR_MAP[colorId];
                  if (!color) return null;
                  return (
                    <i
                      key={colorId}
                      title={color.label}
                      style={{ backgroundColor: color.hex }}
                      className="h-2 w-2 rounded-full ring-1 ring-white/20"
                    />
                  );
                })}
              </span>
            ) : null}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onToggleFavorite(wallpaper.id)}
        aria-label={isFavorite ? `Remove ${wallpaper.title} from saved` : `Save ${wallpaper.title} to favorites`}
        aria-pressed={isFavorite}
        className={`absolute bottom-8 right-2.5 z-20 grid h-7 w-7 place-items-center rounded-lg border backdrop-blur-md transition ${
          isFavorite
            ? 'border-sakura-300/60 bg-sakura-300/20 text-sakura-300 opacity-100'
            : 'border-white/15 bg-[#0d0c12]/70 text-paper/80 opacity-0 hover:border-sakura-300/45 hover:text-sakura-300 focus:opacity-100 group-hover:opacity-100'
        }`}
      >
        <HeartIcon filled={isFavorite} className="h-3.5 w-3.5" />
      </button>
    </article>
  );
}
