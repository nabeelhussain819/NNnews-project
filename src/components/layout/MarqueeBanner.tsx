'use client';

const REPEATS = 4;

export type MarqueeBannerProps = {
  title: string;
};

export function MarqueeBanner({ title }: MarqueeBannerProps) {
  const half = Array.from({ length: REPEATS }, (_, index) => index);

  return (
    <div className="w-full overflow-hidden bg-black py-4" role="presentation">
      <h2 className="sr-only">{title}</h2>

      <div className="flex w-max animate-marquee will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden>
            {half.map((index) => (
              <span key={index} className="flex items-center">
                <span className="px-8 font-display text-base font-semibold uppercase tracking-[0.35em] text-white sm:text-lg">
                  {title}
                </span>
                <span className="size-1.5 shrink-0 bg-brand" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
