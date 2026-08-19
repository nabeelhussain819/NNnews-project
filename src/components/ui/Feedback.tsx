'use client';

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-surface-hover', className)} aria-hidden />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block size-4 animate-spin rounded-none border-2 border-current border-t-transparent',
        className,
      )}
    />
  );
}

export type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  tone?: 'neutral' | 'danger';
};

export function EmptyState({ icon: Icon, title, description, action, tone = 'neutral' }: EmptyStateProps) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center border border-dashed border-line bg-surface-raised px-6 py-16 text-center">
      <Icon
        className={cn('mb-4 size-10', tone === 'danger' ? 'text-danger' : 'text-muted')}
        aria-hidden
      />
      <h2 className="text-base font-semibold text-text">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
