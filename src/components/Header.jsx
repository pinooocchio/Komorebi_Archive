import { ArrowUpRightIcon, BlossomIcon, HeartIcon } from './Icons';

export function Header({ favoriteCount = 0, activeCollection = 'all', onSelectSaved }) {
  const isSavedActive = activeCollection === 'saved';

  return (
    <header className="border-b border-white/[0.08] bg-[#0d0c12]/80 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] w-[min(1200px,calc(100%-2rem))] items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 font-display text-[15px] font-bold tracking-tight text-paper">
          <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-[#261c26] text-sakura-300 ring-1 ring-sakura-300/20">
            <BlossomIcon className="h-3.5 w-3.5" />
          </span>
          <span>
            Komorebi <span className="font-medium text-muted">/ archive</span>
          </span>
        </a>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onSelectSaved}
            aria-pressed={isSavedActive}
            className={`inline-flex items-center gap-2 rounded-[10px] border px-3 py-2 text-xs font-semibold transition ${
              isSavedActive
                ? 'border-sakura-300 bg-sakura-300 text-ink'
                : 'border-sakura-300/25 bg-[#211924] text-sakura-200 hover:border-sakura-300/50 hover:bg-[#2a202d]'
            }`}
          >
            <HeartIcon filled={favoriteCount > 0 || isSavedActive} className="h-3.5 w-3.5" />
            <span>Saved</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                isSavedActive ? 'bg-ink/15 text-ink' : 'bg-white/[0.08] text-sakura-200'
              }`}
            >
              {favoriteCount}
            </span>
          </button>

          <a
            href="https://github.com/pinooocchio/Komorebi_Archive"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sakura-200/90 transition hover:text-sakura-300"
          >
            <span className="hidden sm:inline">View on GitHub</span>
            <span className="sm:hidden">GitHub</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}
