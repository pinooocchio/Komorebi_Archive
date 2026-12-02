import { PAGE_SIZE } from '../../shared/wallpaper-constants.js';
import { SearchIcon } from './Icons';
import { WallpaperCard } from './WallpaperCard';

export function WallpaperGrid({
  wallpapers,
  totalFilteredCount,
  visibleCount,
  isFavorite,
  onOpen,
  onToggleFavorite,
  onLoadMore,
  onResetFilters
}) {
  const visibleItems = wallpapers.slice(0, visibleCount);
  const remaining = Math.max(0, totalFilteredCount - visibleItems.length);
  const nextBatch = Math.min(PAGE_SIZE, remaining);

  return (
    <div>
      <div className="flex items-center justify-between py-4 text-[11px] text-muted">
        <span className="font-medium text-paper/90">
          {totalFilteredCount} {totalFilteredCount === 1 ? 'wallpaper' : 'wallpapers'}
        </span>
        <span className="hidden sm:inline">Click any card to inspect · Press / to search</span>
      </div>

      {visibleItems.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" aria-live="polite">
            {visibleItems.map((wallpaper) => (
              <WallpaperCard
                key={wallpaper.id}
                wallpaper={wallpaper}
                isFavorite={isFavorite(wallpaper.id)}
                onOpen={onOpen}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>

          {remaining > 0 ? (
            <div className="flex justify-center pb-1 pt-7">
              <button
                type="button"
                onClick={onLoadMore}
                className="rounded-[10px] border border-sakura-300/30 bg-[#241c28] px-5 py-2.5 text-xs font-semibold text-sakura-100 transition hover:border-sakura-300/55 hover:bg-[#312536]"
              >
                Load {nextBatch} more ({remaining} remaining)
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="py-16 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.08] bg-[#1a1724] text-sakura-300">
            <SearchIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-xl font-semibold text-paper">No wallpapers found</h2>
          <p className="mt-1.5 text-sm text-muted">
            Try adjusting your search query, color mood, or collection filter.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-[10px] bg-sakura-300 px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-sakura-200"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
