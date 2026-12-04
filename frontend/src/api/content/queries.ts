import { queryOptions } from '@tanstack/react-query';
import { contentApi } from './contentApi';

/** Centralised, hierarchical query keys so invalidation stays predictable. */
export const contentKeys = {
  all: ['content'] as const,
  site: () => [...contentKeys.all, 'site'] as const,
  shop: () => [...contentKeys.all, 'shop'] as const,
  product: (id: string) => [...contentKeys.all, 'product', id] as const,
};

export const siteContentQuery = queryOptions({
  queryKey: contentKeys.site(),
  queryFn: () => contentApi.getSiteContent(),
  staleTime: 5 * 60 * 1000,
});

export const shopContentQuery = queryOptions({
  queryKey: contentKeys.shop(),
  queryFn: () => contentApi.getShopContent(),
  staleTime: 5 * 60 * 1000,
});

export function productQuery(id: string) {
  return queryOptions({
    queryKey: contentKeys.product(id),
    queryFn: () => contentApi.getProduct(id),
    staleTime: 5 * 60 * 1000,
  });
}
