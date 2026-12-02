import { ArrowUpRightIcon, BlossomIcon } from './Icons';

export function Footer() {
  return (
    <footer className="mx-auto mt-10 flex w-[min(1200px,calc(100%-2rem))] flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] py-7 text-xs text-muted">
      <a href="#top" className="inline-flex items-center gap-2 font-display font-bold text-paper transition hover:text-sakura-300">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#261c26] text-sakura-300">
          <BlossomIcon className="h-3 w-3" />
        </span>
        <span>Komorebi Archive</span>
      </a>

      <span className="text-[11px] text-[#867d90]">Curated for quiet screens and clear contrast.</span>

      <a
        href="https://github.com/pinooocchio/Komorebi_Archive"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-sakura-200/90 transition hover:text-sakura-300"
      >
        <span>Browse source on GitHub</span>
        <ArrowUpRightIcon className="h-3.5 w-3.5" />
      </a>
    </footer>
  );
}
