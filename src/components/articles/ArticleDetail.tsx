'use client';

import { ArrowLeft, ExternalLink, Newspaper } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { ArticleGrid } from '@/components/articles/ArticleGrid';
import { Button } from '@/components/ui/Button';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';
import { useArticleById } from '@/hooks/useArticleById';
import { categoryLabel } from '@/lib/providers/taxonomy';
import { formatAbsolute, formatRelative } from '@/lib/utils/date';

export function ArticleDetail({ id }: { id: string }) {
  const router = useRouter();
  const { article, related, isLoading } = useArticleById(id);
  const [imageFailed, setImageFailed] = useState(false);

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push('/');
  }

  if (isLoading) return <DetailSkeleton />;

  if (!article) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Newspaper}
          title="Article not available"
          description="This story is no longer in the current feed. Open the front page to browse the latest headlines."
          action={
            <Button variant="primary" onClick={goBack}>
              Back
            </Button>
          }
        />
      </main>
    );
  }

  const category = article.category ? categoryLabel(article.category) : article.categoryLabel;

  return (
    <main className="mx-auto max-w-4xl animate-rise px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={goBack}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-brand hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back
      </button>

      <article>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="bg-brand px-2 py-1 font-bold uppercase tracking-wide text-brand-contrast">
            {article.source.name}
          </span>
          {category ? (
            <span className="bg-accent px-2 py-1 font-bold uppercase tracking-wide text-accent-contrast">
              {category}
            </span>
          ) : null}
          <time dateTime={article.publishedAt} className="text-muted">
            {formatAbsolute(article.publishedAt)} · {formatRelative(article.publishedAt)}
          </time>
        </div>

        <h1 className="mt-4 text-3xl font-bold leading-tight text-text sm:text-4xl">{article.title}</h1>

        {article.author ? (
          <p className="mt-3 text-sm text-muted">By {article.author}</p>
        ) : null}

        {article.imageUrl && !imageFailed ? (
          <img
            src={article.imageUrl}
            alt=""
            decoding="async"
            fetchPriority="high"
            onError={() => setImageFailed(true)}
            className="mt-6 aspect-16/9 w-full border border-line object-cover"
          />
        ) : null}

        {article.description ? (
          <p className="mt-6 text-lg leading-relaxed text-text">{article.description}</p>
        ) : null}

        <div className="mt-8 border-t-2 border-brand pt-6">
          <p className="text-sm text-muted">
            This is a summary supplied by {article.source.name}. Read the full story on their site.
          </p>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 bg-brand px-5 py-3 text-sm font-bold uppercase tracking-wide text-brand-contrast transition-colors hover:bg-brand-hover"
          >
            Read full article at {article.source.name}
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="mt-12">
          <div className="border-b-2 border-brand pb-2">
            <h2 className="text-lg font-bold uppercase tracking-wide text-text">
              More from {article.source.name}
            </h2>
          </div>
          <div className="mt-4">
            <ArticleGrid articles={related} />
          </div>
        </section>
      ) : null}
    </main>
  );
}

function DetailSkeleton() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6" aria-hidden>
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-6 h-5 w-48" />
      <Skeleton className="mt-4 h-10 w-full" />
      <Skeleton className="mt-2 h-10 w-3/4" />
      <Skeleton className="mt-6 aspect-16/9 w-full" />
      <Skeleton className="mt-6 h-5 w-full" />
      <Skeleton className="mt-2 h-5 w-5/6" />
    </main>
  );
}
