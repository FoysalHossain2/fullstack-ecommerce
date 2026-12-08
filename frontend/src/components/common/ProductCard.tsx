import { useState } from 'react';
import { CompareIcon, EyeIcon, HeartIcon } from '../icons';
import { Price } from './Price';
import { RatingStars } from './RatingStars';
import { VariantSwatches } from './VariantSwatches';
import type { ProductVariant } from '@/api/content/types';
import './ProductCard.css';

export interface ProductCardProps {
  name: string;
  price: number;
  compareAt?: number;
  badge?: string;
  inStock?: boolean;
  rating?: number;
  reviews?: number;
  /** Only rendered by the list layout. */
  description?: string;
  /** Colour variants; the first one is active until a swatch is picked. */
  variants: ProductVariant[];
  layout?: 'grid' | 'list';
  /** Controlled wishlist state when wired to StoreContext. */
  wished?: boolean;
  onToggleWishlist?: (variantIndex: number) => void;
  /** Opens the product detail page. */
  onOpen?: (variantIndex: number) => void;
  /** Opens the quick view drawer (eye icon). Falls back to `onOpen`. */
  onQuickView?: (variantIndex: number) => void;
  /** Hands the active variant to the cart; falls back to `onQuickView` / `onOpen`. */
  onAddToCart?: (variantIndex: number) => void;
}

const actionClass =
  'flex h-[38px] w-[38px] items-center justify-center rounded-full bg-white text-ink shadow-[0_4px_14px_rgba(20,20,30,0.12)] transition-colors hover:bg-ink hover:text-white';

/**
 * One product card for every surface. At rest it is just the photo, name, price
 * and colour dots; on hover the shot pans (or crossfades to a second photo) and
 * the quick actions plus the buy bar rise into place.
 */
export default function ProductCard({
  name,
  price,
  compareAt,
  badge,
  inStock = true,
  rating,
  reviews,
  description,
  variants,
  layout = 'grid',
  wished: controlledWished,
  onToggleWishlist,
  onOpen,
  onQuickView,
  onAddToCart,
}: ProductCardProps) {
  const [variantIndex, setVariantIndex] = useState(0);
  const [localWished, setLocalWished] = useState(false);
  const [compared, setCompared] = useState(false);

  const wished = controlledWished ?? localWished;
  const handleToggleWishlist = () => {
    if (onToggleWishlist) {
      onToggleWishlist(variantIndex);
    } else {
      setLocalWished((value) => !value);
    }
  };

  const variant = variants[variantIndex] ?? variants[0];

  if (!variant) return null;

  const open = () => onOpen?.(variantIndex);
  const quickView = () => (onQuickView ?? onOpen)?.(variantIndex);
  const addToCart = () => (onAddToCart ?? onQuickView ?? onOpen)?.(variantIndex);

  const media = (
    <>
      {badge && (
        <span className="absolute top-2.5 left-2.5 z-[2] rounded-full bg-brand px-2 py-0.5 text-[10.5px] leading-normal font-semibold text-white sm:top-3 sm:left-3">
          {badge}
        </span>
      )}
      {!inStock && (
        <span
          className={`absolute left-2.5 z-[2] rounded-full bg-ink px-2 py-0.5 text-[10.5px] leading-normal font-semibold tracking-[0.08em] text-white uppercase sm:left-3 ${badge ? 'top-9 sm:top-10' : 'top-2.5 sm:top-3'
            }`}
        >
          Sold out
        </span>
      )}

      <button type="button" onClick={open} className="pcard__media" aria-label={`Shop ${name}`}>
        <img
          src={variant.image}
          alt={variant.alt}
          loading="lazy"
          draggable="false"
          className="pcard__img pcard__img--base"
        />
        {variant.hoverImage && (
          <img
            src={variant.hoverImage}
            alt={variant.hoverAlt ?? ''}
            aria-hidden="true"
            loading="lazy"
            draggable="false"
            className="pcard__img pcard__img--hover"
          />
        )}
      </button>
    </>
  );

  const swatches = (
    <VariantSwatches
      productName={name}
      variants={variants}
      activeIndex={variantIndex}
      onSelect={setVariantIndex}
      sizeClassName={layout === 'grid' ? 'h-[21px] w-[21px]' : 'h-[18px] w-[18px]'}
    />
  );

  if (layout === 'list') {
    return (
      <article className={`pcard ${variant.hoverImage ? 'pcard--swap' : ''} flex gap-4 border-b border-line pb-5 sm:gap-6`}>
        <div className="pcard__stage w-[118px] shrink-0 sm:w-[168px]">{media}</div>

        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-[15px] font-medium text-ink">{name}</p>

          {rating !== undefined && (
            <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted-2">
              <RatingStars rating={rating} size={11} />
              {reviews !== undefined && <span>({reviews})</span>}
              {!inStock && <span className="font-medium text-brand">Out of stock</span>}
            </div>
          )}

          {description && (
            <p className="mt-2 line-clamp-2 max-w-xl text-[12.5px] leading-relaxed text-muted-2">{description}</p>
          )}

          <p className="mt-2.5 text-[13.5px] font-semibold text-ink">
            <Price price={price} compareAt={compareAt} />
          </p>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
            {swatches}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addToCart}
                disabled={!inStock}
                className="rounded-full bg-ink px-4 py-2 text-[10.5px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
              >
                {inStock ? 'Add to cart' : 'Sold out'}
              </button>
              <button
                type="button"
                onClick={quickView}
                aria-label={`Quick view ${name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink"
              >
                <EyeIcon size={16} />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`pcard ${variant.hoverImage ? 'pcard--swap' : ''}`}>
      <div className="pcard__stage">
        {media}

        <div className="pcard__actions">
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-pressed={wished}
            aria-label={`Add ${name} to wishlist`}
            className={actionClass}
          >
            <HeartIcon size={17} fill={wished ? 'currentColor' : 'none'} className={wished ? 'text-brand' : ''} />
          </button>
          <button
            type="button"
            onClick={() => setCompared((value) => !value)}
            aria-pressed={compared}
            aria-label={`Compare ${name}`}
            className={actionClass}
          >
            <CompareIcon size={17} />
          </button>
            <button type="button" onClick={quickView} aria-label={`Quick view ${name}`} className={actionClass}>
              <EyeIcon size={17} />
            </button>
        </div>

        <button
          type="button"
          onClick={addToCart}
          disabled={!inStock}
          className="pcard__buy disabled:cursor-not-allowed disabled:opacity-70"
        >
          {inStock ? 'Add to cart' : 'Sold out'}
        </button>
      </div>

      <button type="button" onClick={open} className="mt-3.5 block w-full text-left">
        <span className="block text-[15px] leading-snug font-normal text-ink">{name}</span>
        <span className="mt-1 block text-[15px] font-semibold text-ink">
          <Price price={price} compareAt={compareAt} />
        </span>
      </button>

      <div className="mt-3">{swatches}</div>
    </article>
  );
}
