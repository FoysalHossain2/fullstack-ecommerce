import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRightIcon } from '../../icons';
import { formatMoney } from '@/lib/format';
import type { LookbookContent, LookbookProduct } from '@/api/content/types';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface LookbookCardProps {
  product: LookbookProduct;
  isActive: boolean;
  isDimmed: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

function LookbookCard({ product, isActive, isDimmed, onEnter, onLeave }: LookbookCardProps) {
  const [selectedColor, setSelectedColor] = useState<string | undefined>(product.colors?.[0]);

  return (
    <div
      className={`group transition-all duration-300 ease-out ${isDimmed ? 'opacity-40' : 'opacity-100'
        } ${isActive ? '-translate-y-1' : 'translate-y-0'}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
        <Link to={`/product/${encodeURIComponent(product.id)}`} className="block">
          <div
            className={`relative aspect-square overflow-hidden rounded-[6px] bg-stage transition-shadow duration-300 ${isActive ? 'ring-1 ring-ink ring-offset-2 ring-offset-white' : ''
              }`}
          >
            {product.badge && (
              <span className="absolute top-3 left-3 z-10 rounded-full bg-brand px-2.5 py-[3px] text-[11px] leading-normal font-semibold text-white">
                {product.badge}
              </span>
            )}
            <img
              src={product.image}
              alt={product.alt}
              draggable="false"
              className={`h-full w-full object-cover transition-transform duration-500 ease-out ${isActive ? 'scale-[1.04]' : 'scale-100'
                }`}
            />
          </div>

          <p className="mt-3.5 text-[13.5px] leading-snug font-medium text-ink">{product.name}</p>
          <p className="mt-1 flex items-baseline gap-2 text-[13px] font-semibold text-ink">
            {product.compareAt !== undefined && (
              <span className="font-normal text-muted line-through">{formatMoney(product.compareAt)}</span>
            )}
            <span>{formatMoney(product.price)}</span>
          </p>
    </Link>

      {
    product.colors && product.colors.length > 0 && (
      <ul className="mt-2.5 flex items-center gap-2">
        {product.colors.map((color) => (
          <li key={color}>
            <button
              type="button"
              onClick={() => setSelectedColor(color)}
              aria-label={`Show ${product.name} in ${color}`}
              aria-pressed={selectedColor === color}
              style={{ backgroundColor: color }}
              className={`block h-[18px] w-[18px] rounded-full border border-ink/10 transition-all duration-200 ${selectedColor === color
                  ? 'ring-1 ring-ink ring-offset-2'
                  : 'ring-1 ring-transparent hover:ring-ink/25 hover:ring-offset-2'
                }`}
            />
          </li>
        ))}
      </ul>
    )
  }
    </div >
  );
}

export interface LookbookProps {
  content: LookbookContent;
}

export default function Lookbook({ content }: LookbookProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleEnter = (productId: string) => setHoveredId(productId);
  const handleLeave = () => setHoveredId(null);

  return (
    <section id="lookbook" aria-labelledby="lookbook-title" className="bg-white py-8 lg:py-14">
      <div className="mx-auto grid w-full max-w-[1480px] grid-cols-1 gap-8 px-[18px] sm:px-7 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: -36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[8px] bg-stage sm:aspect-[3/4]">
            <img
              src={content.model.image}
              alt={content.model.alt}
              draggable="false"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {content.pins.map((pin) => {
              const product = content.products.find((item) => item.id === pin.productId);
              const isActive = hoveredId === pin.productId;

              return (
                <button
                  key={pin.id}
                  type="button"
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  onMouseEnter={() => handleEnter(pin.productId)}
                  onMouseLeave={handleLeave}
                  onFocus={() => handleEnter(pin.productId)}
                  onBlur={handleLeave}
                  onClick={() => handleEnter(pin.productId)}
                  aria-label={`Highlight ${product?.name ?? 'this product'}`}
                  className="absolute z-10 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/80 bg-white/25 backdrop-blur-[2px] transition-transform duration-300 ease-out hover:scale-110 focus-visible:scale-110"
                >
                  {isActive && <span className="absolute inset-0 animate-ping rounded-full bg-white/70" />}
                  <span className="relative h-3.5 w-3.5 rounded-full bg-ink ring-2 ring-white" />
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.08 }}
          className="min-w-0"
        >
          <h2
            id="lookbook-title"
            className="text-[clamp(28px,6.4vw,42px)] leading-[1.14] font-medium tracking-[-0.015em] text-ink"
          >
            Trendsetters&rsquo; Lookbook
          </h2>

          <p className="mt-3 max-w-[34rem] text-sm leading-relaxed text-muted-2">{content.lede}</p>

          <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-6">
            {content.products.map((product) => (
              <LookbookCard
                key={product.id}
                product={product}
                isActive={hoveredId === product.id}
                isDimmed={hoveredId !== null && hoveredId !== product.id}
                onEnter={() => handleEnter(product.id)}
                onLeave={handleLeave}
              />
            ))}
          </div>

          <Link
            to={content.bundle.href}
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 text-[14px] font-semibold text-white transition-colors duration-300 hover:bg-ink-soft"
          >
            {content.bundle.label} &ndash; {formatMoney(content.bundle.price)}
            <ArrowUpRightIcon size={18} />
        </Link>
      </motion.div>
    </div>
    </section >
  );
}
