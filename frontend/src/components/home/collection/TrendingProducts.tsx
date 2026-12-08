import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CompareIcon, EyeIcon, HeartIcon } from '../../icons';
import { Price } from '../../common/Price';
import QuickViewDrawer from '../../shop/QuickViewDrawer';
import { useShopContent } from '@/hooks/useShopContent';
import { useStore } from '@/context/StoreContext';
import type { ShopProduct, TrendingProduct } from '@/api/content/types';
import './TrendingProducts.css';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function toShopProduct(p: TrendingProduct, catalog?: ShopProduct[]): ShopProduct {
  const match = catalog?.find(
    (item) =>
      item.id === p.id ||
      item.slug === p.id ||
      item.name.toLowerCase() === p.name.toLowerCase(),
  );
  if (match) return match;

  return {
    id: p.id,
    slug: p.id,
    name: p.name,
    category: 'clothing',
    brand: 'Roiser',
    price: p.price,
    ...(p.compareAt !== undefined ? { compareAt: p.compareAt } : {}),
    ...(p.badge !== undefined ? { badge: p.badge } : {}),
    rating: 4.8,
    reviews: 134,
    sold: 18,
    viewers: 28,
    inStock: true,
    sizes: p.sizes ?? ['S', 'M', 'L', 'XL'],
    description:
      'The garments labelled as Committed are products that have been produced using sustainable fibres or processes, reducing their environmental impact.',
    variants: (p.colors && p.colors.length > 0 ? p.colors : ['#1b1b1d']).map((color, idx) => ({
      name: idx === 0 ? 'Default' : `Option ${idx + 1}`,
      value: color,
      image: p.image,
      alt: p.alt,
    })),
  };
}

export interface TrendingProductsProps {
  products: TrendingProduct[];
}

export default function TrendingProducts({ products }: TrendingProductsProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<ShopProduct | null>(null);
  const { data: shopData } = useShopContent();
  const { addToCart, isWishlisted, toggleWishlist } = useStore();

  const openQuickView = (product: TrendingProduct) => {
    setQuickViewProduct(toShopProduct(product, shopData?.products));
  };

  const handleAddToCart = (product: TrendingProduct) => {
    const resolved = toShopProduct(product, shopData?.products);
    const variant = resolved.variants[0];
    const defaultSize = resolved.sizes[0];
    addToCart({
      id: resolved.id,
      ...(resolved.slug ? { slug: resolved.slug } : {}),
      name: resolved.name,
      category: resolved.category,
      price: resolved.price,
      ...(resolved.compareAt !== undefined ? { compareAt: resolved.compareAt } : {}),
      image: variant?.image ?? product.image,
      ...(variant?.name ? { color: variant.name } : {}),
      ...(defaultSize ? { size: defaultSize } : {}),
      quantity: 1,
    });
  };

  const handleToggleWishlist = (product: TrendingProduct) => {
    const resolved = toShopProduct(product, shopData?.products);
    const variant = resolved.variants[0];
    const defaultSize = resolved.sizes[0];
    toggleWishlist({
      id: resolved.id,
      ...(resolved.slug ? { slug: resolved.slug } : {}),
      name: resolved.name,
      category: resolved.category,
      price: resolved.price,
      ...(resolved.compareAt !== undefined ? { compareAt: resolved.compareAt } : {}),
      image: variant?.image ?? product.image,
      ...(variant?.name ? { color: variant.name } : {}),
      ...(defaultSize ? { size: defaultSize } : {}),
      inStock: resolved.inStock,
    });
  };

  const productHref = (product: TrendingProduct) => {
    const match = shopData?.products.find(
      (item) =>
        item.id === product.id ||
        item.slug === product.id ||
        item.name.toLowerCase() === product.name.toLowerCase(),
    );
    return `/product/${encodeURIComponent(match?.slug ?? match?.id ?? product.id)}`;
  };
  return (
    <section className="trending" aria-label="Top trending products">
      <div className="container">
        <ul className="trending__grid">
          {products.map((product, index) => (
            <motion.li
              className="product-card"
              key={product.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: EASE, delay: (index % 4) * 0.06 }}
            >
              <div className="product-card__media">
                <Link className="product-card__image-link" to={productHref(product)} aria-label={product.name}>
                  {product.badge && <span className="product-card__badge">{product.badge}</span>}
                  <img
                    className="product-card__image"
                    src={product.image}
                    alt={product.alt}
                    loading="lazy"
                    draggable="false"
                  />
                </Link>

                <div className="product-card__actions">
                    <button
                      type="button"
                      onClick={() => handleToggleWishlist(product)}
                      aria-pressed={isWishlisted(toShopProduct(product, shopData?.products).id)}
                      aria-label={`Add ${product.name} to wishlist`}
                    >
                      <HeartIcon
                        size={17}
                        fill={
                          isWishlisted(toShopProduct(product, shopData?.products).id)
                            ? 'currentColor'
                            : 'none'
                        }
                        className={
                          isWishlisted(toShopProduct(product, shopData?.products).id)
                            ? 'text-brand'
                            : ''
                        }
                      />
                    </button>
                    <button type="button" aria-label={`Compare ${product.name}`}>
                      <CompareIcon size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      aria-label={`Quick view ${product.name}`}
                    >
                      <EyeIcon size={17} />
                    </button>
                </div>

                <div className="product-card__buy">
                  <button
                    className="product-card__cart"
                    type="button"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>
                  {product.sizes && (
                    <ul className="product-card__sizes" aria-label="Available sizes">
                      {product.sizes.map((size) => (
                        <li key={size}>{size}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="product-card__info">
                <Link className="product-card__name" to={productHref(product)}>
                  {product.name}
                </Link>
                <p className="product-card__price">
                  <Price price={product.price} compareAt={product.compareAt} compareClassName="is-compare" />
                </p>
                {
                  product.colors && (
                    <ul className="product-card__colors" aria-label="Available colors">
                      {product.colors.map((color) => (
                        <li key={color} style={{ background: color }} />
                      ))}
                    </ul>
                  )
                }
              </div>
            </motion.li>
          ))
          }
        </ul >
      </div >

      <QuickViewDrawer
        product={quickViewProduct}
        categoryLabels={shopData?.categoryLabels ?? {}}
        onClose={() => setQuickViewProduct(null)}
      />
    </section >
  );
}
