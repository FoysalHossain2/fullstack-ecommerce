import { useQuery } from '@tanstack/react-query';
import { shopContentQuery } from '@/api/content/queries';

/** Shop catalogue, facets and pagination config, served from the content API. */
export function useShopContent() {
  return useQuery(shopContentQuery);
}
