/**
 * Domain types for the storefront content.
 *
 * These mirror the shapes the content API (today a typed in-memory catalogue,
 * later a CMS/HTTP endpoint) returns. Components receive these types as props,
 * so every section is fully typed without importing raw data modules.
 */

/* ------------------------------------------------------------------ */
/* Shared primitives                                                    */
/* ------------------------------------------------------------------ */

export interface Money {
  price: number;
  compareAt?: number;
}

export interface Cta {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  to: string;
}

export interface AnchorLink {
  label: string;
  href: string;
}

export interface PhoneLink {
  label: string;
  href: string;
}

export interface OpeningHour {
  day: string;
  time: string;
}

export type CategoryIconKey = 'handbag' | 'jacket' | 'dress' | 'tshirt' | 'heel' | 'tote' | 'hat';

export type ServiceIconKey = 'package' | 'truck' | 'key' | 'support';

/* ------------------------------------------------------------------ */
/* Home page content                                                    */
/* ------------------------------------------------------------------ */

export interface HeroPanel {
  image: string;
  alt: string;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string[];
  cta: Cta;
  panels: HeroPanel[];
}

export interface CategoryCircle {
  name: string;
  href: string;
  icon?: CategoryIconKey;
  variant?: 'sale';
}

export interface SpotlightItem extends Money {
  id: string;
  name: string;
  href: string;
  image: string;
  alt: string;
  badge?: string;
}

export interface LookbookProduct extends Money {
  id: string;
  name: string;
  href: string;
  image: string;
  alt: string;
  badge?: string;
  colors?: string[];
}

export interface LookbookPin {
  id: string;
  productId: string;
  x: number;
  y: number;
}

export interface LookbookContent {
  lede: string;
  model: { image: string; alt: string };
  pins: LookbookPin[];
  products: LookbookProduct[];
  bundle: { label: string; price: number; href: string };
}

export interface TrendingProduct extends Money {
  id: string;
  name: string;
  href: string;
  image: string;
  alt: string;
  badge?: string;
  sizes?: string[];
  colors?: string[];
}

export interface CategoryCard {
  title: string;
  href: string;
  image: string;
}

export interface ServiceItem {
  icon: ServiceIconKey;
  title: string;
  text: string;
}

export interface SiteContent {
  primaryNav: NavItem[];
  topbarLinks: AnchorLink[];
  languages: string[];
  currencies: string[];
  searchCategories: string[];
  storePhone: PhoneLink;
  footerStores: string[];
  footerCategories: string[];
  footerLinks: string[];
  openingHours: OpeningHour[];
  supportPhone: PhoneLink;
  services: ServiceItem[];
  cart: { count: number; total: number };
  heroSlides: HeroSlide[];
  categoryCircles: CategoryCircle[];
  spotlightItems: SpotlightItem[];
  lookbook: LookbookContent;
  trendingProducts: TrendingProduct[];
  categoryCards: CategoryCard[];
}

/* ------------------------------------------------------------------ */
/* Shop page content                                                    */
/* ------------------------------------------------------------------ */

export interface Breadcrumb {
  label: string;
  href?: string;
}

export interface ShopBanner {
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  breadcrumbs: Breadcrumb[];
}

export interface ProductVariant {
  name: string;
  value: string;
  image: string;
  alt: string;
  /** Optional second shot (usually the back view) crossfaded in on card hover. */
  hoverImage?: string;
  hoverAlt?: string;
}

/** Who a product is cut for — drives the audience-scoped Women/Men pages. */
export type ProductAudience = 'women' | 'men' | 'unisex';

export interface ShopProduct {
  id: string;
  slug?: string;
  name: string;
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
  /** Sizes still listed in the size run but temporarily unavailable. */
  soldOutSizes?: string[];
  description: string;
  variants: ProductVariant[];
}

export interface FilterCategory {
  id: string;
  label: string;
  count: number;
}

export interface FilterColor {
  name: string;
  value: string;
  count: number;
}

export interface FilterBrand {
  name: string;
  count: number;
}

export interface FilterAvailability {
  id: 'in' | 'out';
  label: string;
  count: number;
}

export interface SortOption {
  id: string;
  label: string;
}

export interface PriceBounds {
  min: number;
  max: number;
}

export interface ShopContent {
  page: ShopBanner;
  priceBounds: PriceBounds;
  products: ShopProduct[];
  categories: FilterCategory[];
  sizes: string[];
  colors: FilterColor[];
  brands: FilterBrand[];
  availability: FilterAvailability[];
  sortOptions: SortOption[];
  categoryLabels: Record<string, string>;
  productsPerPage: number;
}

/* ------------------------------------------------------------------ */
/* Filter state                                                         */
/* ------------------------------------------------------------------ */

export interface ShopFilters {
  categories: string[];
  colors: string[];
  sizes: string[];
  brands: string[];
  stock: string[];
  min: number;
  max: number;
}

export type ShopView = 'grid' | 'list';
