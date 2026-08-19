'use client';

import { X } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export type ChipProps = {
  children: ReactNode;
  selected?: boolean;
  count?: number;
  onClick?: () => void;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
};

export function Chip({
  children,
  selected = false,
  count,
  onClick,
  onRemove,
  removeLabel,
  className,
}: ChipProps) {
  const content = (
    <>
      <span className="truncate">{children}</span>
      {count !== undefined ? (
        <span
          className={cn(
            'min-w-5 px-1.5 py-1 text-center text-xs font-bold leading-none tabular-nums',
            selected ? 'bg-brand-contrast text-brand' : 'bg-accent text-accent-contrast',
          )}
        >
          {count}
        </span>
      ) : null}
    </>
  );

  const shared = cn(
    'inline-flex max-w-full items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors',
    selected
      ? 'border-brand bg-brand text-brand-contrast'
      : 'border-line bg-surface-raised text-text hover:border-brand/50 hover:bg-surface-hover',
    className,
  );

  if (onRemove) {
    return (
      <span className={shared}>
        {content}
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? 'Remove filter'}
          className="-mr-1 rounded-none p-0.5 opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="size-3" aria-hidden />
        </button>
      </span>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={shared}>
      {content}
    </button>
  );
}
