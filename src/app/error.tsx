'use client';

import { ServerCrash } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[app] unhandled error', error);
  }, [error]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <EmptyState
        icon={ServerCrash}
        tone="danger"
        title="Something went wrong"
        description="The page failed to render. Reloading usually fixes it."
        action={
          <Button variant="primary" onClick={reset}>
            Reload
          </Button>
        }
      />
    </main>
  );
}
