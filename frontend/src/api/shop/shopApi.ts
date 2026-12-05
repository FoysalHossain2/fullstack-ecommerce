/**
 * Shop API — fetches live product data from the backend.
 *
 * The Vite dev-server proxy forwards /api → http://localhost:4000, so no
 * absolute URL or env var is needed. In production the same path works as
 * long as the frontend is served from the same origin as the API, or the
 * proxy is kept in the deployment config.
 */

import type { ProductAudience, ShopContent, ShopProduct } from '@/api/content/types';
import { shopContent as staticContent } from '@/api/content/shop';

// ── Types that mirror the backend response shape ──────────────────────────────

interface BackendVariant {
  name: string;
  value: string;
  image: string;
  alt?: string;
}

interface BackendProduct {
  id?: string;
  _id: string;
  name: string;
  slug: string;
  category: string;
  audience?: ProductAudience;
  brand: string;
  price: number;
  compareAt?: number;
  badge?: string;
  rating: number;
  reviews: number;
  sold: number;
  viewers: number;
  inStock: boolean;
  sizes: string[];
  soldOutSizes?: string[];
  description?: string;
  variants: BackendVariant[];
}

interface BackendPagination {
  totalItems: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface BackendResponse {
  data: BackendProduct[];
  meta: {
    requestId: string;
    pagination: BackendPagination;
  };
}

// ── Mapper ────────────────────────────────────────────────────────────────────

function toShopProduct(p: BackendProduct): ShopProduct {
  return {
    id: p.id ?? p._id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    ...(p.audience ? { audience: p.audience } : {}),
    brand: p.brand,
    price: p.price,
    ...(p.compareAt !== undefined ? { compareAt: p.compareAt } : {}),
    ...(p.badge !== undefined ? { badge: p.badge } : {}),
    rating: p.rating,
    reviews: p.reviews,
    sold: p.sold,
    viewers: p.viewers,
    inStock: p.inStock,
    sizes: p.sizes,
    soldOutSizes: p.soldOutSizes ?? [],
    description: p.description ?? '',
    variants: p.variants.map((v) => ({
      name: v.name,
      value: v.value,
      image: v.image,
      alt: v.alt ?? v.name,
    })),
  };
}

// ── Fetch ─────────────────────────────────────────────────────────────────────

/**
 * Fetches all active products from the backend and merges them with the
 * static facet / UI config from the in-memory shop content.
 *
 * Products come from MongoDB; categories, colors, sizes, brands, sort
 * options and the banner stay in the static config until a CMS is wired up.
 */
export async function fetchShopContent(): Promise<ShopContent> {
  // Fetch up to 100 products in one go (matches the backend's max limit).
  const res = await fetch('/api/v1/products?limit=100&page=1');

  if (!res.ok) {
    throw new Error(`Failed to fetch products: ${res.status} ${res.statusText}`);
  }

  const json: BackendResponse = await res.json();
  const products = json.data.map(toShopProduct);

  // Derive priceBounds from the actual product prices so the range slider
  // always covers the real data, not a hard-coded constant.
  const prices = products.map((p) => p.price);
  const priceBounds =
    prices.length > 0
      ? { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) }
      : staticContent.priceBounds;

  return {
    // Live data
    products,
    priceBounds,

    // Static UI config (facets, banner, sort options)
    page: staticContent.page,
    categories: staticContent.categories,
    sizes: staticContent.sizes,
    colors: staticContent.colors,
    brands: staticContent.brands,
    availability: staticContent.availability,
    sortOptions: staticContent.sortOptions,
    categoryLabels: staticContent.categoryLabels,
    productsPerPage: staticContent.productsPerPage,
  };
}

/**
 * Fetches a single product by slug (or id) from the backend API, falling back
 * to the full shop listing when an id is passed instead of a slug.
 */
export async function fetchProductBySlugOrId(idOrSlug: string): Promise<ShopProduct | null> {
  const res = await fetch(`/api/v1/products/${encodeURIComponent(idOrSlug)}`);
  if (res.ok) {
    const json: { data?: BackendProduct } = await res.json();
    if (json.data) return toShopProduct(json.data);
  }

  const shop = await fetchShopContent();
  return (
    shop.products.find(
      (product) => product.id === idOrSlug || product.slug === idOrSlug,
    ) ?? null
  );
}
