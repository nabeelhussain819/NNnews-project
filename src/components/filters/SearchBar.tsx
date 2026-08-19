'use client';

import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';

export type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function SearchBar({ value, onChange, placeholder = 'Search articles…' }: SearchBarProps) {
  const [draft, setDraft] = useState(value);
  const emit = useDebouncedCallback(onChange, 400);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  function handleChange(next: string) {
    setDraft(next);
    emit(next);
  }

  return (
    <div className="relative flex-1">
      <Search
        className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        type="search"
        role="searchbox"
        aria-label="Search articles"
        value={draft}
        onChange={(event) => handleChange(event.target.value)}
        placeholder={placeholder}
        className="h-8 w-full border border-line bg-surface-raised pl-8 pr-8 text-xs text-text transition-colors placeholder:text-muted hover:border-brand/40 focus:border-brand"
      />
      {draft.length > 0 ? (
        <button
          type="button"
          onClick={() => handleChange('')}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-muted transition-colors hover:bg-surface-hover hover:text-text"
        >
          <X className="size-3" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
