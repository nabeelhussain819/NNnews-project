'use client';

import type { ReactNode } from 'react';

import { Chip } from '@/components/ui/Chip';

export function FilterSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold uppercase tracking-wide text-text">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export type ChipOption = {
  value: string;
  label: string;
  count?: number;
  disabled?: boolean;
};

export function ChipMultiSelect({
  options,
  selected,
  onToggle,
  emptyMessage = 'No options available yet.',
}: {
  options: readonly ChipOption[];
  selected: readonly string[];
  onToggle: (value: string) => void;
  emptyMessage?: string;
}) {
  if (options.length === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Chip
          key={option.value}
          selected={selected.includes(option.value)}
          count={option.count}
          onClick={() => onToggle(option.value)}
          className={option.disabled ? 'pointer-events-none opacity-40' : undefined}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  );
}
