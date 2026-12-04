import { siteContent } from './site';
import { fetchShopContent } from '@/api/shop/shopApi';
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
  async getProduct(id: string): Promise<ShopProduct | null> {
    const shop = await fetchShopContent();
    return shop.products.find((product) => product.id === id) ?? null;
  },
};
