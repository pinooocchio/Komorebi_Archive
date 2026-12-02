import { useRef } from 'react';
import { WALLPAPER_COLORS } from '../../shared/wallpaper-constants.js';
import { useSearchHotkey } from '../hooks/useSearchHotkey';
import { ArrowUpRightIcon, CloseIcon, HeartIcon, SearchIcon } from './Icons';

export function LibraryToolbar({
  collections,
  totalCount,
  favoriteCount,
  typeCounts,
  activeCollection,
  activeKind,
  activeColor,
  searchQuery,
  sortBy,
  hasActiveFilters,
  onCollectionChange,
  onKindChange,
  onColorChange,
  onSearchChange,
  onSortChange,
  onClearFilters
}) {
  const searchInputRef = useRef(null);
  useSearchHotkey(searchInputRef);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4" role="group" aria-label="Wallpaper collections">
        <button
          type="button"
          onClick={() => onCollectionChange('all')}
          aria-pressed={activeCollection === 'all'}
          className={`inline-flex items-center gap-2 rounded-[11px] border px-3.5 py-2 text-xs font-semibold transition ${
            activeCollection === 'all'
              ? 'border-sakura-300/30 bg-[#2d2230] text-sakura-100'
              : 'border-transparent bg-transparent text-muted hover:bg-white/[0.04] hover:text-paper'
          }`}
        >
          <span>All scenes</span>
          <span
            className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[10px] ${
              activeCollection === 'all' ? 'bg-sakura-300 text-ink' : 'bg-white/[0.06] text-muted'
            }`}
          >
            {totalCount}
          </span>
        </button>

        {collections.map((collection) => {
          const isActive = activeCollection === collection.id;
          return (
            <button
              key={collection.id}
              type="button"
              onClick={() => onCollectionChange(collection.id)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-2 rounded-[11px] border px-3.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'border-sakura-300/30 bg-[#2d2230] text-sakura-100'
                  : 'border-transparent bg-transparent text-muted hover:bg-white/[0.04] hover:text-paper'
              }`}
            >
              <span>{collection.label}</span>
              <span
                className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[10px] ${
                  isActive ? 'bg-sakura-300 text-ink' : 'bg-white/[0.06] text-muted'
                }`}
              >
                {collection.count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onCollectionChange('saved')}
          aria-pressed={activeCollection === 'saved'}
          className={`inline-flex items-center gap-2 rounded-[11px] border px-3.5 py-2 text-xs font-semibold transition ${
            activeCollection === 'saved'
              ? 'border-sakura-300/30 bg-[#2d2230] text-sakura-100'
              : 'border-transparent bg-transparent text-muted hover:bg-white/[0.04] hover:text-paper'
          }`}
        >
          <HeartIcon filled={activeCollection === 'saved'} className="h-3.5 w-3.5 text-sakura-300" />
          <span>Saved</span>
          <span
            className={`min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[10px] ${
              activeCollection === 'saved' ? 'bg-sakura-300 text-ink' : 'bg-white/[0.06] text-muted'
            }`}
          >
            {favoriteCount}
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="flex h-11 flex-1 items-center gap-3 rounded-[13px] border border-white/[0.09] bg-[#0f0e16] px-3.5 text-muted focus-within:border-sakura-300/50 md:max-w-[440px]">
          <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by title, resolution, format, color…"
            aria-label="Search wallpapers"
            autoComplete="off"
            className="w-full bg-transparent text-[13px] text-paper outline-none placeholder:text-[#70687d]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="rounded-md p-1 text-muted transition hover:bg-white/[0.06] hover:text-paper"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="rounded-[5px] border border-[#453e52] px-1.5 py-0.5 text-[10px] font-medium text-[#8b8399]">
              /
            </kbd>
          )}
        </label>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-[12px] border border-white/[0.09] bg-[#0f0e16] p-1" role="group" aria-label="Wallpaper type">
            {[
              { id: 'all', label: 'All', count: typeCounts.all },
              { id: 'still', label: 'Still', count: typeCounts.still },
              { id: 'live', label: 'Live', count: typeCounts.live }
            ].map((tab) => {
              const isActive = activeKind === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onKindChange(tab.id)}
                  aria-pressed={isActive}
                  className={`rounded-[9px] px-3.5 py-1.5 text-xs font-semibold transition ${
                    isActive ? 'bg-sakura-300 text-ink' : 'text-muted hover:text-paper'
                  }`}
                >
                  {tab.label}
                  <span className={`ml-1.5 text-[10px] ${isActive ? 'text-ink/75' : 'text-muted/70'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 rounded-[12px] border border-white/[0.09] bg-[#0f0e16] px-3 py-2 text-xs text-muted">
            <span className="text-[11px] text-[#7c7489]">Sort</span>
            <select
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value)}
              aria-label="Sort wallpapers"
              className="bg-transparent text-xs font-semibold text-paper outline-none"
            >
              <option value="featured" className="bg-[#15131e] text-paper">Featured</option>
              <option value="name-asc" className="bg-[#15131e] text-paper">Name A–Z</option>
              <option value="resolution-desc" className="bg-[#15131e] text-paper">Resolution</option>
              <option value="size-desc" className="bg-[#15131e] text-paper">File size</option>
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-b border-white/[0.08] py-3.5">
        <div className="shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sakura-100">Color</p>
          <p className="mt-0.5 text-[10px] text-[#7c7489]">Choose a mood</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Filter by color">
          {WALLPAPER_COLORS.map((color) => {
            const isActive = activeColor === color.id;
            const background =
              color.id === 'black'
                ? 'linear-gradient(135deg, #121118 50%, #565163 50%)'
                : color.hex;

            return (
              <button
                key={color.id}
                type="button"
                onClick={() => onColorChange(isActive ? null : color.id)}
                aria-label={`Filter ${color.label}`}
                aria-pressed={isActive}
                title={`${color.label} (${color.id})`}
                style={{ background }}
                className={`h-6 w-6 rounded-full transition duration-150 hover:scale-110 ${
                  isActive
                    ? 'ring-2 ring-sakura-200 ring-offset-2 ring-offset-[#15131e]'
                    : color.id === 'white'
                      ? 'ring-1 ring-[#80798c]'
                      : 'ring-1 ring-white/15'
                }`}
              />
            );
          })}
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-sakura-200 transition hover:text-sakura-300"
          >
            <span>Clear filters</span>
            <ArrowUpRightIcon className="h-3 w-3" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
