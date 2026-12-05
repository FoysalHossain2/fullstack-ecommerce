import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloseIcon, CompareIcon, EyeIcon, HeartIcon, MinusIcon, PlusIcon } from '../icons';
import { RatingStars } from '../common/RatingStars';
import { VariantSwatches } from '../common/VariantSwatches';
import { formatMoney } from '@/lib/format';
import type { ShopProduct } from '@/api/content/types';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface GalleryShot {
  key: string;
  src: string;
  alt: string;
  variantIndex: number;
}

/** Every photo the catalogue knows about, stacked top to bottom in the gallery. */
function buildGallery(product: ShopProduct): GalleryShot[] {
  const shots: GalleryShot[] = [];
  const seen = new Set<string>();

  const push = (src: string, alt: string, variantIndex: number) => {
    if (seen.has(src)) return;
    seen.add(src);
    shots.push({ key: `${variantIndex}-${shots.length}`, src, alt, variantIndex });
  };

  product.variants.forEach((variant, index) => {
    push(variant.image, variant.alt, index);
    if (variant.hoverImage) push(variant.hoverImage, variant.hoverAlt ?? variant.alt, index);
  });

  return shots;
}

interface QuickViewContentProps {
  product: ShopProduct;
  initialVariantIndex: number;
  categoryLabels: Record<string, string>;
  onClose: () => void;
}

function QuickViewContent({ product, initialVariantIndex, categoryLabels, onClose }: QuickViewContentProps) {
  const soldOutSizes = product.soldOutSizes ?? [];
  const firstAvailable = product.sizes.find((option) => !soldOutSizes.includes(option)) ?? product.sizes[0];

  const [variantIndex, setVariantIndex] = useState(initialVariantIndex);
  const [size, setSize] = useState(
    product.sizes.includes('L') && !soldOutSizes.includes('L') ? 'L' : firstAvailable,
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wished, setWished] = useState(false);
  const [compared, setCompared] = useState(false);

  const galleryRef = useRef<HTMLDivElement>(null);
  const variant = product.variants[variantIndex] ?? product.variants[0];
  const total = product.price * quantity;
  const gallery = useMemo(() => buildGallery(product), [product]);

  const discount =
    product.badge ??
    (product.compareAt ? `-${Math.round((1 - product.price / product.compareAt) * 100)}%` : undefined);

  /** Pick a colour and bring its photo to the top of the scrolling gallery. */
  const selectVariant = (index: number) => {
    setVariantIndex(index);

    const galleryEl = galleryRef.current;
    const target = galleryEl?.querySelector<HTMLElement>(`[data-variant="${index}"]`);
    if (galleryEl && target) {
      galleryEl.scrollTo({ top: target.offsetTop - 8, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-4 px-5 py-4 sm:px-7">
        <p className="text-[17px] font-medium text-ink">Quick View</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f2f4] text-ink transition-colors hover:bg-line"
        >
          <CloseIcon size={16} />
        </button>
      </div>

      <div className="grid min-h-0 flex-1 gap-6 px-5 pb-9 sm:px-7 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] md:grid-rows-[minmax(0,1fr)] md:gap-8 md:overflow-hidden">
        {/* Gallery: one photo per variant (plus its hover shot), stacked and scrollable. */}
        <div
          ref={galleryRef}
          className="relative flex flex-col gap-3 md:h-full md:overflow-y-auto md:overscroll-contain md:pr-1"
        >
          {gallery.map((shot) => {
            const active = shot.variantIndex === variantIndex;

            return (
              <button
                key={shot.key}
                type="button"
                data-variant={shot.variantIndex}
                onClick={() => selectVariant(shot.variantIndex)}
                aria-label={`Show ${product.variants[shot.variantIndex]?.name ?? product.name}`}
                aria-current={active || undefined}
                className={`relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-[6px] bg-stage transition-opacity ${
                  active ? 'block' : 'hidden md:block'
                }`}
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  draggable="false"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                {active && product.badge && (
                  <span className="absolute top-3 left-3 z-10 rounded-full bg-brand px-2.5 py-1 text-[11px] leading-normal font-semibold text-white">
                    {product.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="md:h-full md:overflow-y-auto md:overscroll-contain md:pr-1">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-2 uppercase">
            {categoryLabels[product.category] ?? 'Clothing'}
          </p>
          <h2
            id="quickview-title"
            className="mt-1.5 text-[30px] leading-[1.12] font-normal tracking-[-0.01em] text-ink sm:text-[34px]"
          >
            {product.name}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[13px] text-muted-2">
            <span className="flex items-center gap-1.5">
              <RatingStars rating={product.rating} size={14} />
              <span>({product.reviews} reviews)</span>
            </span>
            <span>{product.sold} sold in last 32 hours</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="text-[22px] font-medium text-ink">{formatMoney(product.price)}</p>
            {product.compareAt !== undefined && (
              <p className="text-[15px] font-normal text-muted line-through">{formatMoney(product.compareAt)}</p>
            )}
            {discount && (
              <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] leading-normal font-semibold text-white">
                {discount}
              </span>
            )}
          </div>

          <p className="mt-3 text-[13.5px] leading-[1.65] text-muted-2">{product.description}</p>

          <p className="mt-3.5 flex items-center gap-2 text-[13.5px] text-ink-soft">
            <EyeIcon size={16} />
            <span>
              <span className="font-medium">{product.viewers}</span> people are viewing this right now
            </span>
          </p>

          <hr className="my-5 border-line" />

          <p className="text-[13.5px] text-ink">
            Colors: <span className="text-muted-2">{variant.name}</span>
          </p>
          <div className="mt-2.5">
            <VariantSwatches
              productName={product.name}
              variants={product.variants}
              activeIndex={variantIndex}
              onSelect={selectVariant}
              sizeClassName="h-[28px] w-[28px]"
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-[13.5px] text-ink">
              selected size: <span className="text-muted-2">{size}</span>
            </p>
            <a
              href="#size-guide"
              className="text-[13px] font-medium text-ink underline underline-offset-2 transition-colors hover:text-brand"
            >
              Size Guide
            </a>
          </div>

          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.sizes.map((option) => {
              const unavailable = soldOutSizes.includes(option);

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  disabled={unavailable}
                  aria-pressed={size === option}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border text-[12.5px] transition-colors ${
                    unavailable
                      ? 'cursor-not-allowed border-line text-muted opacity-70'
                      : size === option
                        ? 'border-ink bg-ink text-white'
                        : 'border-line text-ink hover:border-ink'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <p className="mt-5 text-[13.5px] text-ink">Quantity:</p>
          <div className="mt-2.5 flex w-[210px] max-w-full items-center justify-between rounded-[10px] border border-line px-4 py-3">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              aria-label="Decrease quantity"
              className="text-ink transition-colors hover:text-brand"
            >
              <MinusIcon size={15} />
            </button>
            <span className="min-w-3 text-center text-[14px] font-medium text-ink">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.min(10, value + 1))}
              aria-label="Increase quantity"
              className="text-ink transition-colors hover:text-brand"
            >
              <PlusIcon size={15} />
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAdded(true)}
              disabled={!product.inStock}
              className="h-11 flex-1 rounded-full bg-ink px-5 text-[11.5px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              {product.inStock ? (added ? 'Added to cart' : `Add to cart - ${formatMoney(total)}`) : 'Sold out'}
            </button>
            <button
              type="button"
              onClick={() => setCompared((value) => !value)}
              aria-pressed={compared}
              aria-label="Compare this product"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
                compared ? 'border-ink text-ink' : 'border-line text-ink hover:border-ink'
              }`}
            >
              <CompareIcon size={17} />
            </button>
            <button
              type="button"
              onClick={() => setWished((value) => !value)}
              aria-pressed={wished}
              aria-label="Add to wishlist"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
                wished ? 'border-brand text-brand' : 'border-line text-ink hover:border-ink'
              }`}
            >
              <HeartIcon size={17} fill={wished ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            className="mt-3 h-11 w-full rounded-full bg-brand px-5 text-[11.5px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#c52825] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Buy it now
          </button>
        </div>
      </div>
    </>
  );
}

export interface QuickViewDrawerProps {
  product: ShopProduct | null;
  initialVariantIndex?: number;
  categoryLabels: Record<string, string>;
  onClose: () => void;
}

export default function QuickViewDrawer({
  product,
  initialVariantIndex = 0,
  categoryLabels,
  onClose,
}: QuickViewDrawerProps) {
  useEffect(() => {
    if (!product) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="quickview-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[560px] flex-col overflow-y-auto overscroll-contain bg-white shadow-[-20px_0_60px_rgba(20,20,30,0.18)] md:max-w-[880px] md:overflow-hidden"
          >
            <QuickViewContent
              key={`${product.id}-${initialVariantIndex}`}
              product={product}
              initialVariantIndex={initialVariantIndex}
              categoryLabels={categoryLabels}
              onClose={onClose}
            />
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
