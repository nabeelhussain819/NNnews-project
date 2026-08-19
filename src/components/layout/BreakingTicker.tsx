'use client';

import type { Article } from '@/types/article';

export type BreakingTickerProps = {
  label?: string;
  articles: readonly Article[];
};

export function BreakingTicker({ label = 'Breaking News', articles }: BreakingTickerProps) {
  if (articles.length === 0) return null;

  return (
    <div className="flex w-full items-stretch overflow-hidden bg-[#111]">
      <span className="z-10 flex shrink-0 items-center bg-brand px-5 font-display text-sm font-semibold uppercase tracking-widest text-brand-contrast sm:px-6 sm:text-base">
        {label}
      </span>

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div className="flex w-max animate-ticker items-center will-change-transform">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {articles.map((article) => (
                <span key={article.id} className="flex items-center">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={copy === 1 ? -1 : 0}
                    className="whitespace-nowrap px-7 py-4 font-display text-base font-light tracking-wide text-white transition-colors hover:text-brand"
                  >
                    {article.title}
                  </a>
                  <span className="text-white/25" aria-hidden>
                    |
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
