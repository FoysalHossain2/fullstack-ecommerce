import type { ShopBanner, ShopContent, ShopProduct } from '@/api/content/types';

export type AudienceScope = 'women' | 'men';

/** Unisex pieces belong on both audience pages; unknown audience defaults to unisex. */
export function matchesAudience(product: ShopProduct, audience: AudienceScope): boolean {
  const productAudience = product.audience ?? 'unisex';
  return productAudience === audience || productAudience === 'unisex';
}

/**
 * Narrows the shared catalogue to one audience and swaps in that audience's
 * banner, so /women and /men reuse the shop experience with only their pieces.
 * Price bounds are recomputed from the scoped products so the range slider
 * still covers the prices actually on screen.
 */
export function scopeShopToAudience(
  content: ShopContent,
  audience: AudienceScope,
  page: ShopBanner,
): ShopContent {
  const products = content.products.filter((product) => matchesAudience(product, audience));
  const prices = products.map((product) => product.price);
  const priceBounds =
    prices.length > 0
      ? { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) }
      : content.priceBounds;

  return { ...content, products, priceBounds, page };
}
