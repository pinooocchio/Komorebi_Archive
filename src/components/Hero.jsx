import { motion } from 'framer-motion';
import { ArrowUpRightIcon } from './Icons';

export function Hero({ stats, featuredWallpaper, onOpenFeatured }) {
  const { total = 0, stillCount = 0, liveCount = 0, collectionCount = 0 } = stats || {};

  return (
    <section className="grid items-end gap-8 pb-10 pt-10 md:pb-14 md:pt-16 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="max-w-2xl">
        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-sakura-300"
        >
          <span className="h-2 w-2 rounded-full bg-sakura-300 shadow-[0_0_14px_#f3b6cc]" />
          Curated still &amp; live scene archive
        </motion.p>

        <motion.h1
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.05, ease: 'easeOut' }}
          className="mt-5 font-display text-5xl font-bold leading-[0.98] tracking-[-0.055em] text-paper sm:text-6xl md:text-[76px]"
        >
          Quiet scenes
          <br />
          <span className="text-sakura-300">for your screen.</span>
        </motion.h1>

        <motion.p
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.1, ease: 'easeOut' }}
          className="mt-5 max-w-[490px] text-sm leading-7 text-muted md:text-[15px]"
        >
          A compact gallery of still and moving wallpapers. Filter by collection, mood color, or format — then inspect
          and download the original in full resolution.
        </motion.p>

        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.15, ease: 'easeOut' }}
          className="mt-8 flex flex-wrap items-center gap-5 sm:gap-6"
        >
          <div className="flex flex-col gap-0.5">
            <strong className="font-display text-xl font-bold text-paper">{total}</strong>
            <span className="text-[11px] text-muted">wallpapers</span>
          </div>
          <i className="h-7 w-px bg-white/[0.1]" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <strong className="font-display text-xl font-bold text-paper">{stillCount}</strong>
            <span className="text-[11px] text-muted">still images</span>
          </div>
          <i className="h-7 w-px bg-white/[0.1]" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <strong className="font-display text-xl font-bold text-paper">{liveCount}</strong>
            <span className="text-[11px] text-muted">live scenes</span>
          </div>
          <i className="h-7 w-px bg-white/[0.1]" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <strong className="font-display text-xl font-bold text-paper">{collectionCount}</strong>
            <span className="text-[11px] text-muted">collections</span>
          </div>
        </motion.div>
      </div>

      {featuredWallpaper ? (
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.12, ease: 'easeOut' }}
          className="hidden lg:block"
        >
          <button
            type="button"
            onClick={() => onOpenFeatured(featuredWallpaper)}
            className="group relative block w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-card text-left shadow-panel transition duration-300 hover:-translate-y-1 hover:border-sakura-300/45"
            aria-label={`Preview featured wallpaper ${featuredWallpaper.title}`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1a1724]">
              <img
                src={featuredWallpaper.previewSrc || featuredWallpaper.src}
                alt={featuredWallpaper.alt}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c12]/90 via-[#0d0c12]/20 to-transparent" />
              <span className="absolute left-3.5 top-3.5 rounded-md bg-[#0d0c12]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-sakura-300 backdrop-blur-md">
                Featured scene
              </span>
              {featuredWallpaper.resolution ? (
                <span className="absolute right-3.5 top-3.5 rounded-md bg-[#0d0c12]/75 px-2 py-1 text-[10px] font-medium text-paper/85 backdrop-blur-md">
                  {featuredWallpaper.resolution}
                </span>
              ) : null}
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-paper">{featuredWallpaper.title}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {featuredWallpaper.collectionLabel} · {featuredWallpaper.format || 'Image'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-sakura-200 transition group-hover:bg-sakura-300 group-hover:text-ink">
                Inspect
                <ArrowUpRightIcon className="h-3 w-3" />
              </span>
            </div>
          </button>
        </motion.div>
      ) : null}
    </section>
  );
}
