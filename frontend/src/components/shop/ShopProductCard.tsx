import { useState } from 'react';
import { CompareIcon, EyeIcon, HeartIcon } from '../icons';
import { Price } from '../common/Price';
import { RatingStars } from '../common/RatingStars';
import { VariantSwatches } from '../common/VariantSwatches';
import type { ShopProduct, ShopView } from '@/api/content/types';

export interface ShopProductCardProps {
  product: ShopProduct;
  view?: ShopView;
  onQuickView: (product: ShopProduct, variantIndex?: number) => void;
}

/** Floating circular action shown over the product stage. */
const actionButton =
  'flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgba(23,24,28,0.12)] transition-colors hover:text-brand';

export default function ShopProductCard({ product, view = 'grid', onQuickView }: ShopProductCardProps) {
  const [variantIndex, setVariantIndex] = useState(0);
  const [wished, setWished] = useState(false);
  const [compared, setCompared] = useState(false);

  const variant = product.variants[variantIndex] ?? product.variants[0];

  const quickView = () => onQuickView(product, variantIndex);

  if (view === 'list') {
    return (
      <article className="group flex gap-4 border-b border-line pb-5 sm:gap-6">
        <button
          type="button"
          onClick={quickView}
          className="relative aspect-[4/5] w-[118px] shrink-0 overflow-hidden rounded-[6px] bg-stage sm:w-[168px]"
          aria-label={`Quick view ${product.name}`}
        >
          {product.badge && (
            <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-brand px-2 py-0.5 text-[10.5px] leading-normal font-semibold text-white">
              {product.badge}
            </span>
          )}
          <img
            src={variant.image}
            alt={variant.alt}
            loading="lazy"
            draggable="false"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </button>

        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-[15px] font-medium text-ink">{product.name}</h3>

          <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted-2">
            <RatingStars rating={product.rating} size={11} />
            <span>({product.reviews})</span>
            {!product.inStock && <span className="font-medium text-brand">Out of stock</span>}
          </div>

          <p className="mt-2 line-clamp-2 max-w-xl text-[12.5px] leading-relaxed text-muted-2">
            {product.description}
          </p>

          <div className="mt-2.5">
            <p className="mt-0.5 text-[13.5px] font-semibold text-ink">
              <Price price={product.price} compareAt={product.compareAt} />
            </p>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
            <VariantSwatches
              productName={product.name}
              variants={product.variants}
              activeIndex={variantIndex}
              onSelect={setVariantIndex}
              sizeClassName="h-[18px] w-[18px]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={quickView}
                className="rounded-full bg-ink px-4 py-2 text-[10.5px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-ink-soft"
              >
                Add to cart
              </button>
              <button
                type="button"
                onClick={quickView}
                aria-label={`Quick view ${product.name}`}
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
    <article className="group">
      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-stage">
          {product.badge && (
            <span className="absolute top-3 left-3 z-10 rounded-full bg-brand px-2 py-0.5 text-[10.5px] leading-normal font-semibold text-white">
              {product.badge}
            </span>
          )}
          {!product.inStock && (
            <span className="absolute top-3 left-3 z-10 rounded-full bg-ink px-2 py-0.5 text-[10.5px] leading-normal font-semibold tracking-[0.08em] text-white uppercase">
              Sold out
            </span>
          )}

          <img
            src={variant.image}
            alt={variant.alt}
            loading="lazy"
            draggable="false"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />

          <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setWished((value) => !value)}
              aria-pressed={wished}
              aria-label={`Add ${product.name} to wishlist`}
              className={actionButton}
            >
              <HeartIcon size={17} fill={wished ? 'currentColor' : 'none'} className={wished ? 'text-brand' : ''} />
            </button>
            <button
              type="button"
              onClick={() => setCompared((value) => !value)}
              aria-pressed={compared}
              aria-label={`Compare ${product.name}`}
              className={actionButton}
            >
              <CompareIcon size={17} />
            </button>
            <button
              type="button"
              onClick={quickView}
              aria-label={`Quick view ${product.name}`}
              className={actionButton}
            >
              <EyeIcon size={17} />
            </button>
          </div>

          <button
            type="button"
            onClick={quickView}
            className="absolute inset-x-3 bottom-3 z-10 rounded-full bg-white py-3 text-[11px] font-semibold tracking-[0.16em] text-ink uppercase shadow-[0_2px_10px_rgba(23,24,28,0.10)] transition-colors hover:bg-ink hover:text-white"
          >
            Add to cart
          </button>
        </div>
      </div>

      <div className="mt-3.5">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          {product.sizes.map((size) => (
            <span key={size} className="text-[11px] tracking-[0.14em] text-ink-soft uppercase">
              {size}
            </span>
          ))}
        </div>

        <h3 className="mt-2.5 text-[15px] leading-snug font-normal text-ink">{product.name}</h3>
        <p className="mt-1.5 text-[15px] font-medium text-ink">
          <Price price={product.price} compareAt={product.compareAt} />
        </p>

        <div className="mt-3">
          <VariantSwatches
            productName={product.name}
            variants={product.variants}
            activeIndex={variantIndex}
            onSelect={setVariantIndex}
            sizeClassName="h-[21px] w-[21px]"
          />
        </div>
      </div>
    </article>
  );
}
