import { HEADLINES_QUERY, heroImageUrls, selectHero, uniqueOrigins } from '@/lib/articles/headlines';
import { getArticles } from '@/lib/server/articles-service';

const RENDER_TIMEOUT_MS = 7000;
const PRECONNECT_LIMIT = 3;

export async function HeroPreload() {
  const images = await loadHeroImages();
  const lcp = images[0];
  if (!lcp) return null;

  return (
    <>
      {uniqueOrigins(images, PRECONNECT_LIMIT).map((origin) => (
        <link key={origin} rel="preconnect" href={origin} />
      ))}
      <link rel="preload" as="image" href={lcp} fetchPriority="high" />
    </>
  );
}

async function loadHeroImages(): Promise<string[]> {
  try {
    const response = await getArticles(HEADLINES_QUERY, AbortSignal.timeout(RENDER_TIMEOUT_MS));
    return heroImageUrls(selectHero(response.items));
  } catch {
    return [];
  }
}
