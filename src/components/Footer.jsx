import { ArrowUpRightIcon, BlossomIcon } from './Icons';

export function Footer() {
  return (
    <footer className="mx-auto mt-8 flex w-[min(1200px,calc(100%-2rem))] items-center justify-between gap-4 border-t border-white/[0.08] py-6 text-xs text-muted">
      <a href="#top" className="inline-flex items-center gap-2 font-semibold text-paper transition hover:text-sakura-300">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#261c26] text-sakura-300">
          <BlossomIcon className="h-3 w-3" />
        </span>
        <span>Komorebi</span>
      </a>

      <a
        href="https://github.com/pinooocchio/Komorebi_Archive"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-sakura-200/90 transition hover:text-sakura-300"
      >
        <span>GitHub</span>
        <ArrowUpRightIcon className="h-3.5 w-3.5" />
      </a>
    </footer>
  );
}
