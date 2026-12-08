import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productQuery } from '@/api/content/queries';
import type { ShopProduct } from '@/api/content/types';
import { useShopContent } from '@/hooks/useShopContent';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import { useStore } from '@/context/StoreContext';
import { formatMoney } from '@/lib/format';
import { PageLoader } from '@/components/common/PageLoader';
import { ErrorState } from '@/components/common/ErrorState';
import { RatingStars } from '@/components/common/RatingStars';
import { VariantSwatches } from '@/components/common/VariantSwatches';
import ShopProductCard from '@/components/shop/ShopProductCard';
import QuickViewDrawer from '@/components/shop/QuickViewDrawer';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CompareIcon,
  EyeIcon,
  GridIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  ShareIcon,
  SparkIcon,
  ZoomInIcon,
} from '@/components/icons';

import './ProductDetailsPage.css';

const RECENTLY_VIEWED_KEY = 'roiser_recently_viewed';

type DetailTab = 'description' | 'reviews' | 'shipping' | 'returns';
type ShelfTab = 'related' | 'recent';

interface GalleryShot {
  key: string;
  src: string;
  alt: string;
  variantIndex: number;
}

function buildGallery(product: ShopProduct): GalleryShot[] {
  const shots: GalleryShot[] = [];
  const seen = new Set<string>();

  product.variants.forEach((variant, index) => {
    if (!seen.has(variant.image)) {
      seen.add(variant.image);
      shots.push({
        key: `${index}-main`,
        src: variant.image,
        alt: variant.alt,
        variantIndex: index,
      });
    }
    if (variant.hoverImage && !seen.has(variant.hoverImage)) {
      seen.add(variant.hoverImage);
      shots.push({
        key: `${index}-hover`,
        src: variant.hoverImage,
        alt: variant.hoverAlt ?? variant.alt,
        variantIndex: index,
      });
    }
  });

  return shots;
}

function readRecentlyViewed(): string[] {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function recordRecentlyViewed(id: string): string[] {
  const next = [id, ...readRecentlyViewed().filter((item) => item !== id)].slice(0, 8);
  try {
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

function CheckoutBadges() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex h-6 items-center rounded border border-line bg-white px-2 text-[10px] font-bold italic text-[#1a1f71]">
        VISA
      </span>
      <span
        className="inline-flex h-6 items-center rounded border border-line bg-white px-1.5"
        aria-label="Mastercard"
      >
        <svg viewBox="0 0 24 16" width="22" height="14" aria-hidden="true">
          <circle cx="9" cy="8" r="6" fill="#eb001b" />
          <circle cx="15" cy="8" r="6" fill="#f79e1b" fillOpacity="0.88" />
        </svg>
      </span>
      <span className="inline-flex h-6 items-center rounded border border-line bg-[#2b6cb8] px-2 text-[9px] font-bold tracking-wider text-white">
        AMEX
      </span>
      <span className="inline-flex h-6 items-center rounded border border-line bg-white px-2 text-[10px] font-bold italic text-[#003087]">
        PayPal
      </span>
      <span className="inline-flex h-6 items-center rounded border border-line bg-white px-2 text-[9px] font-bold tracking-wide text-[#ff6000]">
        DISCOVER
      </span>
    </div>
  );
}

export default function ProductDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  useScrollToTop();

  const initialVariantFromState =
    typeof (location.state as { variantIndex?: unknown } | null)?.variantIndex === 'number'
      ? (location.state as { variantIndex: number }).variantIndex
      : 0;

  const { data: product, isPending, isError } = useQuery({
    ...productQuery(id),
    enabled: Boolean(id),
  });
  const { data: shopData } = useShopContent();

  const [variantIndex, setVariantIndex] = useState(initialVariantFromState);
  const [selectedShotKey, setSelectedShotKey] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [compared, setCompared] = useState(false);
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const [copied, setCopied] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');
  const [shelfTab, setShelfTab] = useState<ShelfTab>('related');
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [quickView, setQuickView] = useState<{
    product: ShopProduct;
    variantIndex: number;
  } | null>(null);

  const mainFrameRef = useRef<HTMLDivElement | null>(null);
  const mainImageRef = useRef<HTMLImageElement | null>(null);

  // Track the pointer so the hover zoom magnifies the spot under the cursor.
  const handleFrameMove = (event: ReactMouseEvent<HTMLDivElement>) => {
    const frame = mainFrameRef.current;
    const image = mainImageRef.current;
    if (!frame || !image) return;
    const rect = frame.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    image.style.transformOrigin = `${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`;
  };

  const handleFrameLeave = () => {
    if (mainImageRef.current) {
      mainImageRef.current.style.transformOrigin = '50% 50%';
    }
  };

  // Reset per-product state whenever the product changes
  useEffect(() => {
    if (!product) return;
    const soldOut = product.soldOutSizes ?? [];
    const defaultSize =
      product.sizes.includes('L') && !soldOut.includes('L')
        ? 'L'
        : product.sizes.find((s) => !soldOut.includes(s)) ?? product.sizes[0];

    setVariantIndex(
      initialVariantFromState < product.variants.length ? initialVariantFromState : 0,
    );
    setSelectedShotKey(null);
    setSelectedSize(defaultSize);
    setQuantity(1);
    setAdded(false);
    setActiveTab('description');
    setRecentIds(recordRecentlyViewed(product.id));
  }, [product, initialVariantFromState]);

  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const gallery = useMemo(() => (product ? buildGallery(product) : []), [product]);

  // Keyboard navigation for the image lightbox
  useEffect(() => {
    if (lightboxIndex === null || gallery.length === 0) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx - 1 + gallery.length) % gallery.length,
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((idx) => (idx === null ? null : (idx + 1) % gallery.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, gallery.length]);

  if (isPending) return <PageLoader />;
  if (isError) return <ErrorState />;

  if (!product) {
    return (
      <div className="mx-auto max-w-[1440px] px-[18px] py-20 text-center sm:px-7">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-2 uppercase">
          Product not found
        </p>
        <h1 className="mt-2 text-[28px] font-normal text-ink">
          We couldn&apos;t find that product
        </h1>
        <p className="mt-2 text-[14px] text-muted-2">
          It may have been moved or is no longer available.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-ink px-7 text-[11.5px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-ink-soft"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const allProducts = shopData?.products ?? [];
  const categoryLabels = shopData?.categoryLabels ?? {};
  const categoryLabel = categoryLabels[product.category] ?? product.category ?? 'Clothing';
  const soldOutSizes = product.soldOutSizes ?? [];

  const activeVariant = product.variants[variantIndex] ?? product.variants[0];
  const wished = isWishlisted(product.id);
  const activeShot =
    gallery.find((shot) => shot.key === selectedShotKey) ??
    gallery.find((shot) => shot.variantIndex === variantIndex) ??
    gallery[0];

  const discount =
    product.badge ??
    (product.compareAt
      ? `-${Math.round((1 - product.price / product.compareAt) * 100)}%`
      : undefined);

  const total = product.price * quantity;
  const sku = (product.slug ?? product.id).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);

  // Prev / Next navigation across the shop catalogue
  const currentIdx = allProducts.findIndex(
    (p) => p.id === product.id || (product.slug && p.slug === product.slug),
  );
  const prevProduct =
    allProducts.length > 1
      ? allProducts[(currentIdx - 1 + allProducts.length) % allProducts.length]
      : undefined;
  const nextProduct =
    allProducts.length > 1 ? allProducts[(currentIdx + 1) % allProducts.length] : undefined;

  // Related & recently viewed shelves
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);

  const recentProducts = recentIds
    .filter((rid) => rid !== product.id)
    .map((rid) => allProducts.find((p) => p.id === rid))
    .filter((p): p is ShopProduct => Boolean(p))
    .slice(0, 4);

  const shelfProducts = shelfTab === 'related' ? relatedProducts : recentProducts;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="bg-white pb-16">
      {/* ── Top breadcrumb & product pager ──────────────────────────────── */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-[18px] py-4 sm:px-7">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2 text-[12px] text-muted-2 sm:text-[12.5px]"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Homepage
          </Link>
          <span aria-hidden="true">&gt;</span>
          <Link to="/shop" className="transition-colors hover:text-ink">
            {categoryLabel}
          </Link>
          <span aria-hidden="true">&gt;</span>
          <span className="truncate text-ink underline underline-offset-4">{product.name}</span>
        </nav>

        <div className="flex shrink-0 items-center gap-2 text-ink">
          <button
            type="button"
            disabled={!prevProduct}
            onClick={() =>
              prevProduct && navigate(`/product/${encodeURIComponent(prevProduct.slug ?? prevProduct.id)}`)
            }
            aria-label="Previous product"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-2 transition-colors hover:bg-[#f2f2f4] hover:text-ink disabled:opacity-30"
          >
            <ChevronLeftIcon size={15} />
          </button>
          <Link
            to="/shop"
            aria-label="Back to shop grid"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-2 transition-colors hover:bg-[#f2f2f4] hover:text-ink"
          >
            <GridIcon size={15} />
          </Link>
          <button
            type="button"
            disabled={!nextProduct}
            onClick={() =>
              nextProduct && navigate(`/product/${encodeURIComponent(nextProduct.slug ?? nextProduct.id)}`)
            }
            aria-label="Next product"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-2 transition-colors hover:bg-[#f2f2f4] hover:text-ink disabled:opacity-30"
          >
            <ChevronRightIcon size={15} />
          </button>
        </div>
      </div>

      {/* ── Main 2-column product section ───────────────────────────────── */}
      <section className="mx-auto max-w-[1440px] px-[18px] pt-2 sm:px-7">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:gap-14">
          {/* Left: Vertical thumbnails + Main image */}
          <div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row sm:gap-4">
            <div className="pdp-thumbs flex gap-2.5 overflow-x-auto pb-1 sm:max-h-[min(78vh,687px)] sm:w-[82px] sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:pr-1 sm:pb-0">
              {gallery.map((shot) => {
                const isActive = shot.key === activeShot?.key;
                return (
                  <button
                    key={shot.key}
                    type="button"
                    onClick={() => {
                      setSelectedShotKey(shot.key);
                      setVariantIndex(shot.variantIndex);
                    }}
                    aria-label={`View ${shot.alt}`}
                    aria-current={isActive || undefined}
                    className={`aspect-[4/5] w-[62px] shrink-0 overflow-hidden rounded-[6px] border bg-[#f4f3f1] transition-all sm:w-full ${isActive
                      ? 'border-ink ring-1 ring-ink'
                      : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                  >
                    <img
                      src={shot.src}
                      alt={shot.alt}
                      draggable="false"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            <div
              ref={mainFrameRef}
              onMouseMove={handleFrameMove}
              onMouseLeave={handleFrameLeave}
              className="pdp-frame relative aspect-[4/5] w-full min-w-0 flex-1 overflow-hidden rounded-[12px] bg-[#f4f3f1] sm:max-h-[620px] lg:aspect-auto lg:h-[min(78vh,687px)] lg:max-h-none"
            >
              {activeShot && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = gallery.findIndex((s) => s.key === activeShot.key);
                    setLightboxIndex(idx >= 0 ? idx : 0);
                  }}
                  aria-label={`Zoom ${activeShot.alt}`}
                  className="block h-full w-full cursor-zoom-in"
                >
                  <img
                    ref={mainImageRef}
                    src={activeShot.src}
                    alt={activeShot.alt}
                    draggable="false"
                    className="pdp-frame__img h-full w-full object-cover"
                  />
                </button>
              )}
              {discount && (
                <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">
                  {discount}
                </span>
              )}
              <span className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-medium text-ink shadow-sm lg:inline-flex">
                <ZoomInIcon size={13} />
                Hover to zoom
              </span>
            </div>
          </div>

          {/* Right: Product purchase details */}
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-2 uppercase">
              {categoryLabel}
            </p>
            <h1 className="mt-1.5 text-[26px] leading-[1.15] font-normal tracking-[-0.01em] text-ink sm:text-[32px] lg:text-[34px]">
              {product.name}
            </h1>

            {/* Rating + sold */}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-muted-2">
              <span className="flex items-center gap-1.5">
                <RatingStars rating={product.rating} size={13} />
                <span>({product.reviews} reviews)</span>
              </span>
              <span className="flex items-center gap-1 font-medium text-brand">
                <SparkIcon size={13} />
                <span>{product.sold} sold in last 32 hours</span>
              </span>
            </div>

            {/* Price */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <p className="text-[24px] font-medium text-ink">{formatMoney(product.price)}</p>
              {product.compareAt !== undefined && (
                <p className="text-[16px] text-muted line-through">
                  {formatMoney(product.compareAt)}
                </p>
              )}
              {discount && (
                <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {discount}
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-3.5 text-[13.5px] leading-[1.65] text-muted-2">
                {product.description}
              </p>
            )}

            {/* Live viewers */}
            <p className="mt-3.5 flex items-center gap-2 text-[13.5px] text-ink-soft">
              <EyeIcon size={16} />
              <span>
                <span className="font-medium">{product.viewers}</span> people are viewing this right
                now
              </span>
            </p>

            <hr className="my-5 border-line" />

            {/* Colors */}
            {product.variants.length > 0 && (
              <div>
                <p className="text-[13.5px] text-ink">
                  Colors: <span className="text-muted-2">{activeVariant?.name}</span>
                </p>
                <div className="mt-2.5">
                  <VariantSwatches
                    productName={product.name}
                    variants={product.variants}
                    activeIndex={variantIndex}
                    onSelect={(idx) => {
                      setVariantIndex(idx);
                      setSelectedShotKey(null);
                    }}
                    sizeClassName="h-[28px] w-[28px]"
                  />
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="mt-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13.5px] text-ink">
                    selected size: <span className="text-muted-2">{selectedSize ?? '—'}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="text-[13px] font-medium text-ink underline underline-offset-2 transition-colors hover:text-brand"
                  >
                    Size Guide
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.sizes.map((option) => {
                    const unavailable = soldOutSizes.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedSize(option)}
                        disabled={unavailable}
                        aria-pressed={selectedSize === option}
                        className={`flex h-11 w-11 items-center justify-center rounded-full border text-[12.5px] transition-colors ${unavailable
                          ? 'cursor-not-allowed border-line text-muted opacity-50'
                          : selectedSize === option
                            ? 'border-ink bg-ink text-white'
                            : 'border-line text-ink hover:border-ink'
                          }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-5">
              <p className="text-[13.5px] text-ink">Quantity:</p>
              <div className="mt-2.5 flex w-[160px] items-center justify-between rounded-[10px] border border-line px-4 py-3">
                <button
                  type="button"
                  onClick={() => setQuantity((v) => Math.max(1, v - 1))}
                  aria-label="Decrease quantity"
                  className="text-ink transition-colors hover:text-brand"
                >
                  <MinusIcon size={15} />
                </button>
                <span className="min-w-[20px] text-center text-[14px] font-medium text-ink">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((v) => Math.min(10, v + 1))}
                  aria-label="Increase quantity"
                  className="text-ink transition-colors hover:text-brand"
                >
                  <PlusIcon size={15} />
                </button>
              </div>
            </div>

            {/* CTA row — pill colours match the storefront reference */}
            <div className="mt-6 flex items-stretch gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => {
                  addToCart({
                    id: product.id,
                    ...(product.slug ? { slug: product.slug } : {}),
                    name: product.name,
                    category: product.category,
                    price: product.price,
                    ...(product.compareAt !== undefined ? { compareAt: product.compareAt } : {}),
                    image: activeVariant?.image ?? activeShot?.src ?? '',
                    ...(activeVariant?.name ? { color: activeVariant.name } : {}),
                    ...(selectedSize ? { size: selectedSize } : {}),
                    quantity,
                  });
                  setAdded(true);
                }}
                disabled={!product.inStock}
                className="pdp-cart-btn h-12 min-w-0 flex-1 truncate rounded-full px-3 text-[10.5px] font-semibold tracking-[0.08em] whitespace-nowrap uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40 sm:px-5 sm:text-[11.5px] sm:tracking-[0.14em]"
              >
                {product.inStock
                  ? added
                    ? 'Added ✓'
                    : `Add to cart - ${formatMoney(total)}`
                  : 'Sold out'}
              </button>
              <button
                type="button"
                onClick={() => setCompared((v) => !v)}
                aria-pressed={compared}
                aria-label="Compare"
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors ${compared
                  ? 'border-ink bg-ink text-white'
                  : 'border-line text-ink hover:border-ink'
                  }`}
              >
                <CompareIcon size={17} />
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: product.id,
                    ...(product.slug ? { slug: product.slug } : {}),
                    name: product.name,
                    category: product.category,
                    price: product.price,
                    ...(product.compareAt !== undefined ? { compareAt: product.compareAt } : {}),
                    image: activeVariant?.image ?? activeShot?.src ?? '',
                    ...(activeVariant?.name ? { color: activeVariant.name } : {}),
                    ...(selectedSize ? { size: selectedSize } : {}),
                    inStock: product.inStock,
                  })
                }
                aria-pressed={wished}
                aria-label="Wishlist"
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors ${wished
                  ? 'border-brand text-brand'
                  : 'border-line text-ink hover:border-ink'
                  }`}
              >
                <HeartIcon size={17} fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Buy it now */}
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => {
                addToCart(
                  {
                    id: product.id,
                    ...(product.slug ? { slug: product.slug } : {}),
                    name: product.name,
                    category: product.category,
                    price: product.price,
                    ...(product.compareAt !== undefined ? { compareAt: product.compareAt } : {}),
                    image: activeVariant?.image ?? activeShot?.src ?? '',
                    ...(activeVariant?.name ? { color: activeVariant.name } : {}),
                    ...(selectedSize ? { size: selectedSize } : {}),
                    quantity,
                  },
                  false,
                );
                navigate('/checkout');
              }}
              className="pdp-buy-btn mt-3 h-12 w-full rounded-full px-5 text-[11.5px] font-semibold tracking-[0.14em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40"
            >
              Buy it now
            </button>

            {/* Utility links */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line pb-4 text-[13px] text-ink">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('shipping');
                  document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="transition-colors hover:text-brand"
              >
                Delivery &amp; Return
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="transition-colors hover:text-brand"
              >
                Ask A Question
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 transition-colors hover:text-brand"
              >
                <ShareIcon size={14} />
                <span>{copied ? 'Link copied!' : 'Share'}</span>
              </button>
            </div>

            {/* Delivery & store notes */}
            <div className="mt-4 space-y-2 border-b border-line pb-5 text-[13px] text-muted-2">
              <p>
                <span className="font-medium text-ink">Estimated Delivery:</span> 12 - 26 days
                (International), 3 - 6 days (United States)
              </p>
              <p>Return within 45 days of purchase. Duties &amp; taxes are non-refundable.</p>
              <Link
                to="/shop"
                className="inline-block font-medium text-ink underline underline-offset-4 hover:text-brand"
              >
                View Store Information
              </Link>
            </div>

            {/* SKU / Vendor / Availability / Categories */}
            <dl className="mt-4 space-y-1.5 text-[13px]">
              <div className="flex gap-2">
                <dt className="text-muted-2">SKU:</dt>
                <dd className="text-ink">{sku}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-muted-2">Vendor:</dt>
                <dd className="text-ink">{product.brand}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-muted-2">Available:</dt>
                <dd className={product.inStock ? 'text-ink' : 'text-brand'}>
                  {product.inStock ? 'Instock' : 'Out of stock'}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-muted-2">Categories:</dt>
                <dd className="text-ink">{categoryLabel}</dd>
              </div>
            </dl>

            {/* Guaranteed safe checkout */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-[13px] text-ink">Guaranteed safe checkout:</span>
              <CheckoutBadges />
            </div>
          </div>
        </div>
      </section>

      {/* ── Middle tabs section ─────────────────────────────────────────── */}
      <section id="product-tabs" className="mx-auto mt-14 max-w-[1440px] px-[18px] sm:px-7">
        <div
          role="tablist"
          aria-label="Product information"
          className="flex items-center gap-x-8 gap-y-2 overflow-x-auto border-b border-line pb-3 sm:flex-wrap sm:justify-center"
        >
          {(
            [
              ['description', 'Description'],
              ['reviews', 'Customer Reviews'],
              ['shipping', 'Shipping & Returns'],
              ['returns', 'Return Policies'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key)}
              className={`pb-2 text-[14.5px] whitespace-nowrap font-medium transition-colors sm:text-[15px] ${activeTab === key
                ? 'border-b-2 border-ink text-ink'
                : 'text-muted-2 hover:text-ink'
                }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[8px] border border-line p-6 sm:p-8">
          {activeTab === 'description' && (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div>
                <h2 className="text-[12px] font-semibold tracking-[0.12em] text-ink uppercase">
                  {product.name}
                </h2>
                <p className="mt-3 text-[13.5px] leading-[1.7] text-muted-2">
                  {product.description}
                </p>
                <p className="mt-3 text-[13.5px] leading-[1.7] text-muted-2">
                  Crafted by {product.brand} with attention to everyday comfort, durable stitching,
                  and a versatile silhouette that pairs effortlessly across seasons.
                </p>
              </div>
              <div>
                <h3 className="text-[12px] font-semibold tracking-[0.12em] text-ink uppercase">
                  Composition, Origin and Care Guidelines
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13.5px] text-muted-2">
                  <li>Composition: 55% polyester, 30% acrylic, 13% polyamide, 2% elastane</li>
                  <li>Designed in Barcelona</li>
                  <li>Brand: {product.brand}</li>
                  <li>Machine washing max 30°C / 85°F, short spin dry</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
                <div>
                  <p className="text-[28px] font-medium text-ink">{product.rating.toFixed(1)}</p>
                  <RatingStars rating={product.rating} size={15} />
                  <p className="mt-1 text-[13px] text-muted-2">
                    Based on {product.reviews} verified reviews
                  </p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[6px] bg-[#faf9f7] p-4">
                  <RatingStars rating={5} size={12} />
                  <p className="mt-2 text-[14px] font-medium text-ink">Great quality and fit</p>
                  <p className="mt-1 text-[13px] text-muted-2">
                    The fabric feels substantial and the colour matches the photos accurately.
                  </p>
                </div>
                <div className="rounded-[6px] bg-[#faf9f7] p-4">
                  <RatingStars rating={5} size={12} />
                  <p className="mt-2 text-[14px] font-medium text-ink">Fast delivery</p>
                  <p className="mt-1 text-[13px] text-muted-2">
                    Arrived earlier than expected and fits true to size.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-2 text-[13.5px] leading-[1.7] text-muted-2">
              <p className="font-medium text-ink">Standard &amp; Express Shipping</p>
              <p>United States orders typically arrive within 3 – 6 business days.</p>
              <p>International orders arrive within 12 – 26 business days depending on customs.</p>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-2 text-[13.5px] leading-[1.7] text-muted-2">
              <p className="font-medium text-ink">45-Day Return Policy</p>
              <p>
                Items may be returned unworn, unwashed, and with original tags within 45 days of
                delivery. Duties and taxes are non-refundable.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── Related Products / Recently Viewed ──────────────────────────── */}
      {allProducts.length > 1 && (
        <section className="mx-auto mt-14 max-w-[1440px] px-[18px] sm:px-7">
          <div className="flex items-center justify-center gap-8 border-b border-line pb-3">
            <button
              type="button"
              onClick={() => setShelfTab('related')}
              className={`pb-2 text-[16px] whitespace-nowrap font-normal transition-colors sm:text-[18px] ${shelfTab === 'related'
                ? 'border-b-2 border-ink text-ink'
                : 'text-muted-2 hover:text-ink'
                }`}
            >
              Related Products
            </button>
            <button
              type="button"
              onClick={() => setShelfTab('recent')}
              className={`pb-2 text-[16px] whitespace-nowrap font-normal transition-colors sm:text-[18px] ${shelfTab === 'recent'
                ? 'border-b-2 border-ink text-ink'
                : 'text-muted-2 hover:text-ink'
                }`}
            >
              Recently Viewed
            </button>
          </div>

          {shelfProducts.length > 0 ? (
            <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-4">
              {shelfProducts.map((item) => (
                <ShopProductCard
                  key={item.id}
                  product={item}
                  onQuickView={(p, idx = 0) => setQuickView({ product: p, variantIndex: idx })}
                />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-center text-[13.5px] text-muted-2">
              No recently viewed products yet. Browse the shop to build your history.
            </p>
          )}
        </section>
      )}

      {/* ── Size Guide Modal ────────────────────────────────────────────── */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Size Guide"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-[10px] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-[16px] font-medium text-ink">Size Guide</h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f2f4] text-ink"
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <table className="mt-4 w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-line text-muted-2">
                  <th className="py-2 font-medium">Size</th>
                  <th className="py-2 font-medium">Chest (in)</th>
                  <th className="py-2 font-medium">Waist (in)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-ink">
                <tr><td className="py-2">S</td><td>34–36</td><td>27–29</td></tr>
                <tr><td className="py-2">M</td><td>37–39</td><td>30–32</td></tr>
                <tr><td className="py-2">L</td><td>40–42</td><td>33–35</td></tr>
                <tr><td className="py-2">XL</td><td>43–45</td><td>36–38</td></tr>
                <tr><td className="py-2">XXL</td><td>46–48</td><td>39–41</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Image Lightbox Modal ────────────────────────────────────────── */}
      {lightboxIndex !== null && gallery[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product image zoom"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-white/85 backdrop-blur-[2px]"
        >
          {/* Top-left counter */}
          <span className="absolute top-5 left-6 text-[13px] font-medium text-ink">
            {lightboxIndex + 1} / {gallery.length}
          </span>

          {/* Top-right close button */}
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close image zoom"
            className="absolute top-4 right-5 flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-black/5"
          >
            <CloseIcon size={18} />
          </button>

          {/* Previous arrow */}
          {gallery.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length);
              }}
              aria-label="Previous image"
              className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-black/5 sm:left-6"
            >
              <ChevronLeftIcon size={22} />
            </button>
          )}

          {/* Centered zoomed image */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86vh] max-w-[92vw] overflow-hidden rounded-[12px] bg-[#f4f3f1] shadow-[0_20px_60px_rgba(20,20,30,0.14)] sm:max-w-[82vw]"
          >
            <img
              src={gallery[lightboxIndex].src}
              alt={gallery[lightboxIndex].alt}
              draggable="false"
              className="max-h-[86vh] w-auto max-w-[92vw] object-contain sm:max-w-[82vw]"
            />
          </div>

          {/* Next arrow */}
          {gallery.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % gallery.length);
              }}
              aria-label="Next image"
              className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-black/5 sm:right-6"
            >
              <ChevronRightIcon size={22} />
            </button>
          )}
        </div>
      )}

      {/* ── Quick View Drawer (opened from Related / Recently Viewed eye icon) ── */}
      <QuickViewDrawer
        product={quickView?.product ?? null}
        initialVariantIndex={quickView?.variantIndex ?? 0}
        categoryLabels={categoryLabels}
        onClose={() => setQuickView(null)}
      />
    </div>
  );
}
