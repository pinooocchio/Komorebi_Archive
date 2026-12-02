import { useMemo, useState } from 'react';
import { PAGE_SIZE } from '../../shared/wallpaper-constants.js';
import { Hero } from '../components/Hero';
import { LibraryToolbar } from '../components/LibraryToolbar';
import { WallpaperGrid } from '../components/WallpaperGrid';
import { WallpaperModal } from '../components/WallpaperModal';
import { useWallpaperLibrary } from '../hooks/useWallpaperLibrary';
import { AppLayout } from '../layouts/AppLayout';
import { filterWallpapers, sortWallpapers } from '../utils/wallpaper-library';

export function HomePage() {
  const {
    wallpapers,
    featuredWallpaper,
    collections,
    stats,
    favoriteIds,
    favoriteSet,
    favoriteCount,
    toggleFavorite,
    isFavorite
  } = useWallpaperLibrary();

  const [collection, setCollection] = useState('all');
  const [kind, setKind] = useState('all');
  const [color, setColor] = useState(null);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedWallpaperId, setSelectedWallpaperId] = useState(null);

  const collectionScoped = useMemo(
    () => filterWallpapers(wallpapers, { collection, favoriteIds: favoriteSet }),
    [wallpapers, collection, favoriteSet]
  );

  const typeCounts = useMemo(() => {
    const live = collectionScoped.filter((item) => item.kind === 'live').length;
    return {
      all: collectionScoped.length,
      still: collectionScoped.length - live,
      live
    };
  }, [collectionScoped]);

  const filteredWallpapers = useMemo(() => {
    const filtered = filterWallpapers(wallpapers, {
      collection,
      kind,
      color,
      query,
      favoriteIds: favoriteSet
    });
    return sortWallpapers(filtered, sortBy);
  }, [wallpapers, collection, kind, color, query, sortBy, favoriteSet]);

  const selectedIndex = useMemo(() => {
    if (!selectedWallpaperId) return -1;
    return filteredWallpapers.findIndex((item) => item.id === selectedWallpaperId);
  }, [filteredWallpapers, selectedWallpaperId]);

  const selectedWallpaper =
    selectedIndex >= 0
      ? filteredWallpapers[selectedIndex]
      : wallpapers.find((item) => item.id === selectedWallpaperId) || null;

  const hasActiveFilters = Boolean(collection !== 'all' || kind !== 'all' || color || query.trim() || sortBy !== 'featured');

  function handleCollectionChange(nextCollection) {
    setCollection(nextCollection);
    setVisibleCount(PAGE_SIZE);
  }

  function handleKindChange(nextKind) {
    setKind(nextKind);
    setVisibleCount(PAGE_SIZE);
  }

  function handleColorChange(nextColor) {
    setColor(nextColor);
    setVisibleCount(PAGE_SIZE);
  }

  function handleSearchChange(nextQuery) {
    setQuery(nextQuery);
    setVisibleCount(PAGE_SIZE);
  }

  function handleResetFilters() {
    setCollection('all');
    setKind('all');
    setColor(null);
    setQuery('');
    setSortBy('featured');
    setVisibleCount(PAGE_SIZE);
  }

  function handleHeaderSavedClick() {
    handleCollectionChange(collection === 'saved' ? 'all' : 'saved');
    document.getElementById('library')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <AppLayout
      favoriteCount={favoriteCount}
      activeCollection={collection}
      onSelectSaved={handleHeaderSavedClick}
    >
      <Hero
        stats={stats}
        featuredWallpaper={featuredWallpaper}
        onOpenFeatured={(item) => setSelectedWallpaperId(item.id)}
      />

      <section
        id="library"
        aria-label="Wallpaper library"
        className="rounded-[24px] border border-white/[0.09] bg-[linear-gradient(145deg,rgba(29,26,40,0.96),rgba(20,18,28,0.96))] p-4 shadow-panel sm:p-6"
      >
        <LibraryToolbar
          collections={collections}
          totalCount={wallpapers.length}
          favoriteCount={favoriteIds.length}
          typeCounts={typeCounts}
          activeCollection={collection}
          activeKind={kind}
          activeColor={color}
          searchQuery={query}
          sortBy={sortBy}
          hasActiveFilters={hasActiveFilters}
          onCollectionChange={handleCollectionChange}
          onKindChange={handleKindChange}
          onColorChange={handleColorChange}
          onSearchChange={handleSearchChange}
          onSortChange={setSortBy}
          onClearFilters={handleResetFilters}
        />

        <WallpaperGrid
          wallpapers={filteredWallpapers}
          totalFilteredCount={filteredWallpapers.length}
          visibleCount={visibleCount}
          isFavorite={isFavorite}
          onOpen={(item) => setSelectedWallpaperId(item.id)}
          onToggleFavorite={toggleFavorite}
          onLoadMore={() => setVisibleCount((current) => current + PAGE_SIZE)}
          onResetFilters={handleResetFilters}
        />
      </section>

      <WallpaperModal
        wallpaper={selectedWallpaper}
        open={Boolean(selectedWallpaper)}
        isFavorite={selectedWallpaper ? isFavorite(selectedWallpaper.id) : false}
        hasPrevious={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filteredWallpapers.length - 1}
        currentPosition={selectedIndex >= 0 ? selectedIndex + 1 : 0}
        totalCount={filteredWallpapers.length}
        onClose={() => setSelectedWallpaperId(null)}
        onPrevious={() => {
          if (selectedIndex > 0) {
            setSelectedWallpaperId(filteredWallpapers[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredWallpapers.length - 1) {
            setSelectedWallpaperId(filteredWallpapers[selectedIndex + 1].id);
          }
        }}
        onToggleFavorite={toggleFavorite}
        onSelectColor={handleColorChange}
      />
    </AppLayout>
  );
}
