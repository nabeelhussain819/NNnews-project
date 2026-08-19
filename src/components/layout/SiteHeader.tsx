'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';

import type { CategoryId } from '@/types/article';

import { PreferencesDrawer } from '@/components/preferences/PreferencesDrawer';
import { useHeadlines, useMeta } from '@/hooks/useArticles';
import { usePreferences } from '@/hooks/usePreferences';
import { CATEGORY_IDS } from '@/lib/providers/taxonomy';
import { Header } from './Header';

const EMPTY_FACETS = { sources: [], authors: [], categories: [] };

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const headlines = useHeadlines(true);
  const meta = useMeta();
  const preferencesController = usePreferences();
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const search = searchParams.get('q') ?? '';

  const rawCategory = searchParams.get('categories')?.split(',')[0] ?? null;
  const activeCategory = (CATEGORY_IDS as readonly string[]).includes(rawCategory ?? '')
    ? (rawCategory as CategoryId)
    : null;

  const onSearchChange = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set('q', value);
      else params.delete('q');
      params.delete('page');

      const target = pathname.startsWith('/article') ? '/' : pathname;
      const query = params.toString();
      router.replace(query ? `${target}?${query}` : target, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return (
    <>
      <Header
        search={search}
        onSearchChange={onSearchChange}
        onOpenPreferences={() => setPreferencesOpen(true)}
        breaking={headlines.breaking}
        activeCategory={activeCategory}
      />

      <PreferencesDrawer
        open={preferencesOpen}
        onClose={() => setPreferencesOpen(false)}
        controller={preferencesController}
        meta={meta.data}
        facets={EMPTY_FACETS}
      />
    </>
  );
}
