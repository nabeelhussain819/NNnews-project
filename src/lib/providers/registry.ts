import 'server-only';

import type { ProviderId } from '@/types/article';
import type { ProviderInfo } from '@/types/api';
import type { NewsProvider } from './types';

import { guardianProvider } from './guardian';
import { newsApiProvider } from './newsapi';
import { nytProvider } from './nyt';

const REGISTRY: Record<ProviderId, NewsProvider> = {
  guardian: guardianProvider,
  nyt: nytProvider,
  newsapi: newsApiProvider,
};

const ALL_PROVIDERS: readonly NewsProvider[] = Object.values(REGISTRY);

function getConfiguredProviders(): NewsProvider[] {
  return ALL_PROVIDERS.filter((provider) => provider.isConfigured());
}

export function resolveProviders(requested: readonly ProviderId[]): NewsProvider[] {
  const configured = getConfiguredProviders();
  if (requested.length === 0) return configured;

  const selected = configured.filter((provider) => requested.includes(provider.id));
  return selected.length > 0 ? selected : configured;
}

export function describeProviders(): ProviderInfo[] {
  return ALL_PROVIDERS.map((provider) => ({
    id: provider.id,
    label: provider.label,
    homepage: provider.homepage,
    configured: provider.isConfigured(),
    categories: [...provider.categories],
  }));
}
