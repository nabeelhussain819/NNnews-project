'use client';

import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

import type { Article } from '@/types/article';

import { Skeleton } from '@/components/ui/Feedback';
import { categoryLabel } from '@/lib/providers/taxonomy';
import { cn } from '@/lib/utils/cn';
import { formatRelative } from '@/lib/utils/date';

const AUTOPLAY_MS = 6000;

export type HeroCarouselProps = {
  articles: readonly Article[];
  isLoading: boolean;
};

export function HeroCarousel({ articles, isLoading }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = articles.length;

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count > 0 && index >= count) setIndex(0);
  }, [count, index]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(() => setIndex((current) => (current + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [paused, count]);

  if (isLoading) return <HeroSkeleton />;
  if (count === 0) return null;

  return (
    <section
      aria-label="Latest headlines"
      aria-roledescription="carousel"
      className="relative overflow-hidden rounded-xl border border-line bg-surface-raised shadow-sm"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') goTo(index + 1);
        if (event.key === 'ArrowLeft') goTo(index - 1);
      }}
    >
      <div className="relative h-[22rem] sm:h-[26rem] lg:h-[30rem]">
        {articles.map((article, slide) => (
          <HeroSlide
            key={article.id}
            article={article}
            active={slide === index}
            position={slide + 1}
            total={count}
          />
        ))}
      </div>

      {count > 1 ? (
        <>
          <HeroArrow side="left" onClick={() => goTo(index - 1)} />
          <HeroArrow side="right" onClick={() => goTo(index + 1)} />

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2">
            {articles.map((article, slide) => (
              <button
                key={article.id}
                type="button"
                aria-label={`Go to headline ${slide + 1} of ${count}`}
                aria-current={slide === index}
                onClick={() => goTo(slide)}
                className={cn(
                  'h-2 rounded-none transition-all',
                  slide === index ? 'w-7 bg-brand' : 'w-2 bg-white/70 hover:bg-white',
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}

function HeroSlide({
  article,
  active,
  position,
  total,
}: {
  article: Article;
  active: boolean;
  position: number;
  total: number;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const category = article.category ? categoryLabel(article.category) : article.categoryLabel;

  return (
    <article
      aria-roledescription="slide"
      aria-label={`${position} of ${total}`}
      aria-hidden={!active}
      className={cn(
        'absolute inset-0 transition-opacity duration-500',
        active ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      {article.imageUrl && !imageFailed ? (
        <img
          src={article.imageUrl}
          alt=""
          loading={position === 1 ? 'eager' : 'lazy'}
          fetchPriority={position === 1 ? 'high' : 'auto'}
          decoding="async"
          onError={() => setImageFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <div className="size-full bg-[#2a2a2a]" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/85">
          <span className="rounded-sm bg-brand px-2 py-1 font-semibold uppercase tracking-wide text-brand-contrast">
            {article.source.name}
          </span>
          {category ? (
            <span className="rounded-sm bg-accent px-2 py-1 font-semibold uppercase tracking-wide text-accent-contrast">
              {category}
            </span>
          ) : null}
          <time dateTime={article.publishedAt}>{formatRelative(article.publishedAt)}</time>
        </div>

        <h2 className="mt-3 max-w-4xl text-2xl leading-tight font-bold text-white sm:text-3xl lg:text-4xl">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={active ? 0 : -1}
            className="hover:underline"
          >
            {article.title}
          </a>
        </h2>

        {article.description ? (
          <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-white/85 sm:text-base">
            {article.description}
          </p>
        ) : null}

        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
          Read full story
          <ExternalLink className="size-3.5" aria-hidden />
        </span>
      </div>
    </article>
  );
}

function HeroArrow({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === 'left' ? 'Previous headline' : 'Next headline'}
      className={cn(
        'absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-none',
        'bg-white/85 text-text transition-colors hover:bg-brand hover:text-brand-contrast',
        side === 'left' ? 'left-3' : 'right-3',
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}

function HeroSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-line" aria-hidden>
      <Skeleton className="h-[22rem] w-full rounded-none sm:h-[26rem] lg:h-[30rem]" />
    </div>
  );
}
