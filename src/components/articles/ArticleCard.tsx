'use client';

import { ImageOff, MoveRight } from 'lucide-react';
import Link from 'next/link';
import { memo, useState } from 'react';

import type { Article } from '@/types/article';

import { categoryLabel } from '@/lib/providers/taxonomy';
import { formatRelative } from '@/lib/utils/date';

export const ArticleCard = memo(function ArticleCard({ article }: { article: Article }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = article.imageUrl !== null && !imageFailed;
  const category = article.category ? categoryLabel(article.category) : article.categoryLabel;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden border border-line bg-surface-raised shadow-sm transition-[transform,border-color] duration-200 ease-out hover:-translate-y-1 hover:border-brand">
      <div className="relative aspect-16/9 w-full overflow-hidden bg-surface-hover">
        {showImage ? (
          <img
            src={article.imageUrl ?? ''}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted">
            <ImageOff className="size-8" aria-hidden />
          </div>
        )}

        <span className="absolute left-3 top-3 bg-brand px-3.5 py-2 font-display text-sm font-semibold uppercase tracking-wider text-brand-contrast">
          {article.source.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
          {category ? (
            <span className="bg-accent px-2.5 py-1 text-xs font-bold uppercase text-accent-contrast">{category}</span>
          ) : null}
          <time dateTime={article.publishedAt}>{formatRelative(article.publishedAt)}</time>
          {article.author ? (
            <>
              <span aria-hidden>·</span>
              <span className="truncate">{article.author}</span>
            </>
          ) : null}
        </div>

        <h2 className="line-clamp-3 text-xl font-bold leading-snug text-text">
          <Link
            href={`/article/${encodeURIComponent(article.id)}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </Link>
        </h2>

        {article.description ? (
          <p className="line-clamp-3 text-base leading-relaxed text-muted">{article.description}</p>
        ) : null}

        <div className="mt-auto flex items-center gap-1.5 pt-2 font-display text-sm font-semibold uppercase tracking-wider text-brand">
          Read article
          <MoveRight className="size-3" aria-hidden />
        </div>
      </div>
    </article>
  );
});
