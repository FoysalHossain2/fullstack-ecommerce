import { siteContent } from './site';
import { fetchProductBySlugOrId, fetchShopContent } from '@/api/shop/shopApi';
import type { ShopContent, ShopProduct, SiteContent } from './types';

/**
 * Resolve a snapshot asynchronously so the data layer behaves like a real
 * network/CMS source. Swapping this for `fetch('/api/v1/...')` later requires
 * no component changes.
 */
function snapshot<T>(data: T): Promise<T> {
  return Promise.resolve(data);
}

export const contentApi = {
  /** Marketing chrome + home page sections. */
  getSiteContent(): Promise<SiteContent> {
    return snapshot(siteContent);
  },

  /** Shop catalogue fetched live from the backend API. */
  getShopContent(): Promise<ShopContent> {
    return fetchShopContent();
  },

  /** Single product lookup used by quick view / product detail routes. */
  async getProduct(idOrSlug: string): Promise < ShopProduct | null > {
      try {
        const live = await fetchProductBySlugOrId(idOrSlug);
        if(live) return live;
      } catch {
        // Fall through to trending fallback if backend is unavailable
      }

    const trending = siteContent.trendingProducts.find((p) => p.id === idOrSlug);
      if(!trending) return null;

      return {
        id: trending.id,
        slug: trending.id,
        name: trending.name,
        category: 'clothing',
        brand: 'Roiser',
        price: trending.price,
        ...(trending.compareAt !== undefined ? { compareAt: trending.compareAt } : {}),
        ...(trending.badge !== undefined ? { badge: trending.badge } : {}),
        rating: 4.8,
        reviews: 134,
        sold: 18,
        viewers: 28,
        inStock: true,
        sizes: trending.sizes ?? ['S', 'M', 'L', 'XL'],
        description:
          'The garments labelled as Committed are products that have been produced using sustainable fibres or processes, reducing their environmental impact.',
        variants: (trending.colors && trending.colors.length > 0 ? trending.colors : ['#1b1b1d']).map(
          (color, index) => ({
            name: index === 0 ? 'Default' : `Option ${index + 1}`,
            value: color,
            image: trending.image,
            alt: trending.alt,
          }),
        ),
      };
    },
};
