import { useEffect, useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WALLPAPER_COLOR_MAP } from '../../shared/wallpaper-constants.js';
import { formatBytes } from '../../shared/wallpaper-metadata.js';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DownloadIcon,
  HeartIcon
} from './Icons';

export function WallpaperModal({
  wallpaper,
  open,
  isFavorite,
  hasPrevious,
  hasNext,
  currentPosition,
  totalCount,
  onClose,
  onPrevious,
  onNext,
  onToggleFavorite,
  onSelectColor
}) {
  const titleId = useId();
  const isVisible = Boolean(open && wallpaper);

  useEffect(() => {
    if (!isVisible) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft' && hasPrevious) {
        event.preventDefault();
        onPrevious();
      } else if (event.key === 'ArrowRight' && hasNext) {
        event.preventDefault();
        onNext();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVisible, hasPrevious, hasNext, onClose, onPrevious, onNext]);

  const sizeLabel = wallpaper ? formatBytes(wallpaper.bytes) : '';
  const metaText = wallpaper
    ? [
        wallpaper.resolution,
        wallpaper.format,
        wallpaper.fps ? `${wallpaper.fps} FPS` : null,
        sizeLabel
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06050a]/80 px-3 py-4 backdrop-blur-md sm:px-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-[1060px] flex-col overflow-hidden rounded-[20px] border border-sakura-300/20 bg-[#15131e] text-paper shadow-modal"
          >
            <div className="relative flex min-h-[220px] flex-1 items-center justify-center overflow-hidden bg-[#0a090f]">
              {wallpaper.src ? (
                wallpaper.isVideo ? (
                  <video
                    key={wallpaper.id}
                    controls
                    autoPlay
                    loop
                    playsInline
                    poster={wallpaper.previewSrc || undefined}
                    className="max-h-[68vh] w-auto max-w-full object-contain"
                  >
                    <source src={wallpaper.src} />
                  </video>
                ) : (
                  <img
                    src={wallpaper.src}
                    alt={wallpaper.alt}
                    className="max-h-[68vh] w-auto max-w-full object-contain"
                  />
                )
              ) : (
                <div className="py-20 text-sm text-muted">Preview unavailable</div>
              )}

              {hasPrevious ? (
                <button
                  type="button"
                  onClick={onPrevious}
                  aria-label="Previous wallpaper"
                  className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-[#100e17]/80 text-paper backdrop-blur-md transition hover:border-sakura-300/50 hover:text-sakura-300"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
              ) : null}

              {hasNext ? (
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next wallpaper"
                  className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-[#100e17]/80 text-paper backdrop-blur-md transition hover:border-sakura-300/50 hover:text-sakura-300"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              ) : null}

              <div className="absolute right-3.5 top-3.5 flex items-center gap-2">
                {totalCount > 1 && currentPosition > 0 ? (
                  <span className="rounded-full border border-white/15 bg-[#100e17]/80 px-2.5 py-1 text-[11px] font-medium text-paper/85 backdrop-blur-md">
                    {currentPosition} / {totalCount}
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close wallpaper preview"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-[#100e17]/85 text-paper backdrop-blur-md transition hover:border-sakura-300/60 hover:text-sakura-300"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-white/[0.08] px-5 py-4 md:flex-row md:items-center md:px-6 md:py-5">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-sakura-300">
                  {wallpaper.kind === 'live' ? 'Live wallpaper' : 'Still wallpaper'} · {wallpaper.collectionLabel}
                </span>

                <h2 id={titleId} className="mt-1 truncate font-display text-lg font-bold tracking-tight text-paper md:text-xl">
                  {wallpaper.title}
                </h2>

                <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-muted">
                  {metaText ? <span>{metaText}</span> : null}

                  {wallpaper.colors?.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {wallpaper.colors.map((colorId) => {
                        const color = WALLPAPER_COLOR_MAP[colorId];
                        if (!color) return null;
                        return (
                          <button
                            key={colorId}
                            type="button"
                            onClick={() => {
                              onSelectColor(colorId);
                              onClose();
                            }}
                            title={`Filter by ${color.label}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-paper/90 transition hover:border-sakura-300/45"
                          >
                            <i style={{ backgroundColor: color.hex }} className="h-2 w-2 rounded-full ring-1 ring-white/20" />
                            <span>{color.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(wallpaper.id)}
                  aria-pressed={isFavorite}
                  className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2.5 text-xs font-semibold transition ${
                    isFavorite
                      ? 'border-sakura-300/60 bg-sakura-300/15 text-sakura-200'
                      : 'border-white/15 bg-white/[0.04] text-paper hover:border-sakura-300/40'
                  }`}
                >
                  <HeartIcon filled={isFavorite} className="h-3.5 w-3.5 text-sakura-300" />
                  <span>{isFavorite ? 'Saved' : 'Save'}</span>
                </button>

                {wallpaper.src ? (
                  <a
                    href={wallpaper.src}
                    download={wallpaper.fileName || true}
                    className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-sakura-300 px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-sakura-200"
                  >
                    <DownloadIcon className="h-3.5 w-3.5" />
                    <span>Download original</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-[10px] bg-white/15 px-4 py-2.5 text-xs font-semibold text-muted"
                  >
                    Unavailable
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
