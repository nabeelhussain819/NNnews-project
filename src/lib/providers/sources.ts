import type { ProviderId } from '@/types/article';

export const CURATED_SOURCES: readonly { id: string; name: string; providerId: ProviderId }[] = [
  { id: 'the-guardian', name: 'The Guardian', providerId: 'guardian' },
  { id: 'the-new-york-times', name: 'The New York Times', providerId: 'nyt' },
  { id: 'bbc-news', name: 'BBC News', providerId: 'newsapi' },
] as const;
