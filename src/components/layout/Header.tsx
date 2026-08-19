'use client';

import { Menu, Search, UserCog, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import type { Article, CategoryId } from '@/types/article';

import { SearchBar } from '@/components/filters/SearchBar';
import { Button } from '@/components/ui/Button';
import { CATEGORIES } from '@/lib/providers/taxonomy';
import { cn } from '@/lib/utils/cn';
import { formatAbsolute } from '@/lib/utils/date';
import { BreakingTicker } from './BreakingTicker';

const MAX_NAV_ITEMS = 5;

const NAV_CATEGORIES = CATEGORIES.slice(0, MAX_NAV_ITEMS);

export type HeaderProps = {
  search: string;
  onSearchChange: (value: string) => void;
  onOpenPreferences: () => void;
  breaking: readonly Article[];
  activeCategory: CategoryId | null;
};

export function Header({
  search,
  onSearchChange,
  onOpenPreferences,
  breaking,
  activeCategory,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <>
      <header className="bg-surface">
        <div
          className="relative isolate bg-[#0d2748] bg-cover bg-center"
          style={{ backgroundImage: 'var(--masthead-image)' }}
        >
          <div
            className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.97)_0%,rgb(255_255_255/0.88)_28%,rgb(255_255_255/0.35)_50%,rgb(255_255_255/0)_68%)]"
            aria-hidden
          />
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:py-12">
          <Link href="/" className="flex items-center gap-4">
            {logoFailed ? (
              <span className="grid size-16 shrink-0 place-items-center bg-brand text-3xl font-bold text-brand-contrast lg:size-24 lg:text-5xl">
                N
              </span>
            ) : (
              <img
                src="/img/logo.png"
                alt="NNNews"
                onError={() => setLogoFailed(true)}
                width={320}
                height={96}
                fetchPriority="high"
                className="h-16 w-auto shrink-0 object-contain drop-shadow-lg lg:h-24"
              />
            )}
          </Link>

          <div className="hidden flex-col items-end text-right text-white [text-shadow:0_1px_4px_rgb(0_0_0_/_0.6)] sm:flex">
            <span className="text-lg font-bold lg:text-2xl">
              {formatAbsolute(new Date().toISOString())}
            </span>
            <span className="mt-0.5 text-xs uppercase tracking-[0.2em] text-white/85 lg:text-sm">
              Today
            </span>
          </div>
        </div>
        </div>
      </header>

      <div className="sticky top-0 z-40">
        <nav className="border-b border-line bg-surface shadow-sm">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label="Toggle search"
              aria-expanded={searchOpen}
              className="grid size-14 shrink-0 place-items-center text-text transition-colors hover:bg-surface-hover hover:text-brand"
            >
              {searchOpen ? <X className="size-6" aria-hidden /> : <Search className="size-6" aria-hidden />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className={cn(
                'grid size-14 shrink-0 place-items-center text-text transition-colors hover:bg-surface-hover hover:text-brand md:hidden',
                searchOpen && 'hidden',
              )}
            >
              <Menu className="size-6" aria-hidden />
            </button>

            {searchOpen ? (
              <div className="min-w-0 flex-1 py-2 pl-1 pr-2">
                <SearchBar value={search} onChange={onSearchChange} />
              </div>
            ) : (
              <ul className="hidden items-center md:flex">
                {NAV_CATEGORIES.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/?categories=${category.id}`}
                      aria-current={activeCategory === category.id ? 'page' : undefined}
                      className={cn(
                        'block px-5 py-5 font-display text-base font-semibold uppercase tracking-wider transition-colors hover:bg-surface-hover hover:text-brand',
                        activeCategory === category.id
                          ? 'border-b-4 border-brand text-brand'
                          : 'text-text',
                      )}
                    >
                      {category.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="ml-auto flex shrink-0 items-center gap-2 py-2">
              <Button
                variant="secondary"
                onClick={onOpenPreferences}
                aria-label="Edit feed preferences"
                className="px-3"
                icon={<UserCog className="size-4" aria-hidden />}
              >
                <span className="hidden sm:inline">Preferences</span>
              </Button>
            </div>
          </div>

          <ul className={cn('border-t border-line md:hidden', menuOpen ? 'block' : 'hidden')}>
            {NAV_CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/?categories=${category.id}`}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'block px-5 py-4 font-display text-base font-semibold uppercase tracking-wider transition-colors hover:bg-surface-hover hover:text-brand',
                    activeCategory === category.id ? 'text-brand' : 'text-text',
                  )}
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <BreakingTicker articles={breaking} />
      </div>
    </>
  );
}
