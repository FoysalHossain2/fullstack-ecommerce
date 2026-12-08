import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CompareIcon,
  EyeIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  SparkIcon,
} from '../icons';
import { RatingStars } from '../common/RatingStars';
import { VariantSwatches } from '../common/VariantSwatches';
import { formatMoney } from '@/lib/format';
import { useStore } from '@/context/StoreContext';
import type { ShopProduct } from '@/api/content/types';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const ZOOM = 2.5;

// ── Build flat gallery from all variant images ────────────────────────────────

interface Shot { key: string; src: string; alt: string; variantIndex: number }

function buildGallery(product: ShopProduct): Shot[] {
  const out: Shot[] = [];
  const seen = new Set<string>();
  product.variants.forEach((v, i) => {
    if (!seen.has(v.image)) {
      seen.add(v.image);
      out.push({ key: String(i), src: v.image, alt: v.alt, variantIndex: i });
    }
  });
  return out;
}

// ── Zoom-enabled main image ───────────────────────────────────────────────────
// Layout (matches screenshot):
//
//   ┌─── imgWrap (position:relative, rounded-[12px]) ───────────────┐
//   │  actual image                                                  │
//   │  lens box (follows cursor)                                     │
//   └────────────────────────────────────────────────────────────────┘
//
// The zoomed result is rendered in a SEPARATE sibling div outside this
// component (passed via a render-prop / portal approach would add complexity,
// so we lift `zoom` state up to the parent and pass a ref for the result pane).

interface ZoomPos { x: number; y: number; on: boolean }

interface MainImageProps {
  src: string;
  alt: string;
  discount?: string;
  onZoom: (pos: ZoomPos) => void;
}

function MainImage({ src, alt, discount, onZoom }: MainImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lensF = 1 / ZOOM; // lens is 1/ZOOM fraction of image dimensions

  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const half = lensF / 2;
    const x = Math.min(1 - half, Math.max(half, (e.clientX - r.left) / r.width));
    const y = Math.min(1 - half, Math.max(half, (e.clientY - r.top) / r.height));
    onZoom({ x, y, on: true });
  }, [lensF, onZoom]);

  const handleLeave = useCallback(() => {
    onZoom({ x: 0.5, y: 0.5, on: false });
  }, [onZoom]);

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative h-full w-full cursor-crosshair select-none overflow-hidden rounded-[12px] bg-[#f4f3f1]"
      style={{ maxHeight: 687 }}
    >
      {/* image */}
      <img
        src={src}
        alt={alt}
        draggable="false"
        className="h-full w-full object-cover"
      />

      {/* badge */}
      {discount && (
        <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold leading-normal text-white">
          {discount}
        </span>
      )}
    </div>
  );
}

// ── Zoom result pane ──────────────────────────────────────────────────────────

interface ZoomPaneProps {
  src: string;
  pos: ZoomPos;
}

function ZoomPane({ src, pos }: ZoomPaneProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[12px] bg-[#f4f3f1] transition-opacity duration-150 ${pos.on ? 'opacity-100' : 'opacity-0'
        }`}
    >
      <div
        className="h-full w-full"
        style={{
          backgroundImage: `url(${src})`,
          backgroundSize: `${ZOOM * 100}%`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: `${pos.x * 100}% ${pos.y * 100}%`,
        }}
      />
    </div>
  );
}

// ── Quick view content ────────────────────────────────────────────────────────

interface QuickViewContentProps {
  product: ShopProduct;
  initialVariantIndex: number;
  categoryLabels: Record<string, string>;
  onClose: () => void;
}

function QuickViewContent({ product, initialVariantIndex, categoryLabels, onClose }: QuickViewContentProps) {
  const soldOutSizes = product.soldOutSizes ?? [];
  const firstAvailable = product.sizes.find((s) => !soldOutSizes.includes(s)) ?? product.sizes[0];

  const [variantIndex, setVariantIndex] = useState(initialVariantIndex);
  const [shotIndex, setShotIndex] = useState(0);
  const [size, setSize] = useState<string | undefined>(
    product.sizes.includes('L') && !soldOutSizes.includes('L') ? 'L' : firstAvailable,
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [cmp, setCmp] = useState(false);
  const [zoom, setZoom] = useState<ZoomPos>({ x: 0.5, y: 0.5, on: false });
  const navigate = useNavigate();
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const wished = isWishlisted(product.id);

  const gallery = useMemo(() => buildGallery(product), [product]);
  const totalShots = gallery.length;
  const shot = gallery[shotIndex] ?? gallery[0]!;
  const variant = product.variants[variantIndex] ?? product.variants[0]!;

  const discount =
    product.badge ??
    (product.compareAt ? `-${Math.round((1 - product.price / product.compareAt) * 100)}%` : undefined);

  // jump to initial variant on open
  useEffect(() => {
    const idx = gallery.findIndex((s) => s.variantIndex === initialVariantIndex);
    setShotIndex(idx >= 0 ? idx : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep variantIndex in sync with shotIndex
  useEffect(() => {
    const s = gallery[shotIndex];
    if (s) setVariantIndex(s.variantIndex);
  }, [shotIndex, gallery]);

  const selectVariant = (idx: number) => {
    setVariantIndex(idx);
    const si = gallery.findIndex((s) => s.variantIndex === idx);
    setShotIndex(si >= 0 ? si : 0);
  };

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  const prev = () => setShotIndex((i) => (i - 1 + totalShots) % totalShots);
  const next = () => setShotIndex((i) => (i + 1) % totalShots);

  const categoryLabel = categoryLabels[product.category] ?? 'Clothing';
  const total = product.price * qty;

  return (
    <>
      {/* ── header ── */}
      <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3.5 sm:px-6">
        <span className="text-[15px] font-medium text-ink">Quick View</span>
        <button
          type="button" onClick={onClose} aria-label="Close"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f2f4] text-ink hover:bg-line transition-colors"
        >
          <CloseIcon size={15} />
        </button>
      </div>

      {/* ── body: [thumbnails | main+zoom | details] ── */}
      <div className="flex min-h-0 flex-1 overflow-hidden">

        {/* ── 1. Thumbnail strip ── */}
        <div className="flex shrink-0 flex-col gap-2 overflow-y-auto overscroll-contain p-3 pr-0" style={{ width: 80 }}>
          {gallery.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setShotIndex(i)}
              aria-label={`Image ${i + 1}`}
              aria-current={i === shotIndex || undefined}
              className={`shrink-0 overflow-hidden rounded-[6px] border-2 transition-all ${i === shotIndex ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100 hover:border-line'
                }`}
              style={{ width: 64, height: 64 }}
            >
              <img src={s.src} alt={s.alt} draggable="false" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>

        {/* ── 2. Main image + floating zoom pane ── */}
        <div className="relative flex min-w-0 flex-1 flex-col p-3">

          {/* image counter */}
          <div className="pointer-events-none absolute top-5 left-5 z-20 rounded-sm bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white">
            {shotIndex + 1} / {totalShots}
          </div>

          {/* prev / next */}
          {totalShots > 1 && (
            <>
              <button type="button" onClick={prev} aria-label="Previous"
                className="absolute left-5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 shadow hover:bg-white transition-colors">
                <ChevronLeftIcon size={14} />
              </button>
              <button type="button" onClick={next} aria-label="Next"
                className="absolute right-5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 shadow hover:bg-white transition-colors">
                <ChevronRightIcon size={14} />
              </button>
            </>
          )}

          {/* main image — fills its column, zoom tracks mouse */}
          <div className="relative flex-1 overflow-hidden rounded-[12px]" style={{ maxHeight: 687 }}>
            <MainImage
              src={shot.src}
              alt={shot.alt}
              discount={discount}
              onZoom={setZoom}
            />

            {/* zoom result pane — absolutely fills the same box, appears on hover */}
            <ZoomPane src={shot.src} pos={zoom} />
          </div>
        </div>

        {/* ── 3. Product details ── */}
        <div
          className="shrink-0 overflow-y-auto overscroll-contain border-l border-line p-5 sm:p-6"
          style={{ width: 320 }}
        >
          <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-2 uppercase">
            {categoryLabel}
          </p>
          <h2
            id="quickview-title"
            className="mt-1 text-[22px] leading-[1.15] font-normal tracking-tight text-ink"
          >
            {product.name}
          </h2>

          {/* rating + sold */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-2">
            <span className="flex items-center gap-1">
              <RatingStars rating={product.rating} size={12} />
              <span>({product.reviews} reviews)</span>
            </span>
            <span className="flex items-center gap-1 font-medium text-brand">
              <SparkIcon size={11} />
              <span>{product.sold} sold in last 32 hours</span>
            </span>
          </div>

          {/* price */}
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[20px] font-medium text-ink">{formatMoney(product.price)}</span>
            {product.compareAt !== undefined && (
              <span className="text-[13px] text-muted line-through">{formatMoney(product.compareAt)}</span>
            )}
            {discount && (
              <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">
                {discount}
              </span>
            )}
          </div>

          {/* description */}
          {product.description && (
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted-2">{product.description}</p>
          )}

          {/* viewers */}
          <p className="mt-2.5 flex items-center gap-1.5 text-[12.5px] text-ink-soft">
            <EyeIcon size={14} />
            <span><span className="font-medium">{product.viewers}</span> people are viewing this right now</span>
          </p>

          <hr className="my-4 border-line" />

          {/* colors */}
          {product.variants.length > 0 && (
            <div>
              <p className="text-[13px] text-ink">Colors: <span className="text-muted-2">{variant.name}</span></p>
              <div className="mt-2">
                <VariantSwatches
                  productName={product.name}
                  variants={product.variants}
                  activeIndex={variantIndex}
                  onSelect={selectVariant}
                  sizeClassName="h-[26px] w-[26px]"
                />
              </div>
            </div>
          )}

          {/* sizes */}
          {product.sizes.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-[13px] text-ink">
                  selected size: <span className="text-muted-2">{size ?? '—'}</span>
                </p>
                <a href="#size-guide" className="text-[12px] font-medium text-ink underline underline-offset-2 hover:text-brand">
                  Size Guide
                </a>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((opt) => {
                  const na = soldOutSizes.includes(opt);
                  return (
                    <button
                      key={opt} type="button"
                      onClick={() => setSize(opt)} disabled={na} aria-pressed={size === opt}
                      className={`flex h-10 w-10 items-center justify-center rounded-full border text-[12px] transition-colors ${na ? 'cursor-not-allowed border-line text-muted opacity-40'
                          : size === opt ? 'border-ink bg-ink text-white'
                            : 'border-line text-ink hover:border-ink'
                        }`}
                    >{opt}</button>
                  );
                })}
              </div>
            </div>
          )}

          {/* quantity */}
          <div className="mt-4">
            <p className="text-[13px] text-ink">Quantity:</p>
            <div className="mt-2 inline-flex items-center gap-4 rounded-[10px] border border-line px-4 py-2.5">
              <button type="button" onClick={() => setQty((v) => Math.max(1, v - 1))} aria-label="−" className="text-ink hover:text-brand transition-colors">
                <MinusIcon size={14} />
              </button>
              <span className="w-4 text-center text-[13.5px] font-medium text-ink">{qty}</span>
              <button type="button" onClick={() => setQty((v) => Math.min(10, v + 1))} aria-label="+" className="text-ink hover:text-brand transition-colors">
                <PlusIcon size={14} />
              </button>
            </div>
          </div>

          {/* add to cart row */}
          <div className="mt-5 flex items-center gap-2">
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
                  image: variant.image,
                  color: variant.name,
                  ...(size ? { size } : {}),
                  quantity: qty,
                });
                setAdded(true);
              }}
              disabled={!product.inStock}
              className="h-11 flex-1 rounded-full bg-ink text-[10.5px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-ink-soft disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {product.inStock ? (added ? 'Added ✓' : `Add to cart — ${formatMoney(total)}`) : 'Sold out'}
            </button>
            <button type="button" onClick={() => setCmp((v) => !v)} aria-pressed={cmp} aria-label="Compare"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${cmp ? 'border-ink bg-ink text-white' : 'border-line text-ink hover:border-ink'}`}>
              <CompareIcon size={16} />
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
                    image: variant.image,
                    color: variant.name,
                    ...(size ? { size } : {}),
                    inStock: product.inStock,
                  })
                }
                aria-pressed={wished}
                aria-label="Wishlist"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${wished ? 'border-brand text-brand' : 'border-line text-ink hover:border-ink'}`}
              >
                <HeartIcon size={16} fill={wished ? 'currentColor' : 'none'} />
              </button>
          </div>

          {/* buy it now */}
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
                  image: variant.image,
                  color: variant.name,
                  ...(size ? { size } : {}),
                  quantity: qty,
                },
                false,
              );
              onClose();
              navigate('/checkout');
            }}
            className="mt-2.5 h-11 w-full rounded-full bg-brand text-[10.5px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#c52825] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Buy it now
          </button>
        </div>
      </div>
    </>
  );
}

// ── Drawer wrapper ────────────────────────────────────────────────────────────

export interface QuickViewDrawerProps {
  product: ShopProduct | null;
  initialVariantIndex?: number;
  categoryLabels: Record<string, string>;
  onClose: () => void;
}

export default function QuickViewDrawer({ product, initialVariantIndex = 0, categoryLabels, onClose }: QuickViewDrawerProps) {
  useEffect(() => {
    if (!product) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-[70]">
          <motion.div onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          <motion.aside
            role="dialog" aria-modal="true" aria-labelledby="quickview-title"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[96vw] flex-col bg-white shadow-[-20px_0_60px_rgba(20,20,30,0.18)]"
            style={{ maxWidth: 1080 }}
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
