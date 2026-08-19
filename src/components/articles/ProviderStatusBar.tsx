'use client';

import { AlertTriangle } from 'lucide-react';

import type { ProviderStatus } from '@/types/api';

export function ProviderStatusBar({ providers }: { providers: readonly ProviderStatus[] }) {
  const failed = providers.filter((provider) => !provider.ok);
  if (failed.length === 0) return null;

  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-2.5 text-xs text-warning"
    >
      <AlertTriangle className="mt-px size-4 shrink-0" aria-hidden />
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold">Showing partial results</span>
        {failed.map((provider) => (
          <span key={provider.id}>
            {provider.label}: {provider.error}
          </span>
        ))}
      </div>
    </div>
  );
}
