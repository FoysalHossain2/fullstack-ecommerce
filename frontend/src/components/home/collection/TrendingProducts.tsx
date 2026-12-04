import { motion } from 'framer-motion';
import { CompareIcon, EyeIcon, HeartIcon } from '../../icons';
import { Price } from '../../common/Price';
import type { TrendingProduct } from '@/api/content/types';
import './TrendingProducts.css';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface TrendingProductsProps {
  products: TrendingProduct[];
}

export default function TrendingProducts({ products }: TrendingProductsProps) {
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
                <a className="product-card__image-link" href={product.href} aria-label={product.name}>
                  {product.badge && <span className="product-card__badge">{product.badge}</span>}
                  <img
                    className="product-card__image"
                    src={product.image}
                    alt={product.alt}
                    loading="lazy"
                    draggable="false"
                  />
                </a>

                <div className="product-card__actions">
                  <button type="button" aria-label={`Add ${product.name} to wishlist`}>
                    <HeartIcon size={17} />
                  </button>
                  <button type="button" aria-label={`Compare ${product.name}`}>
                    <CompareIcon size={17} />
                  </button>
                  <button type="button" aria-label={`Quick view ${product.name}`}>
                    <EyeIcon size={17} />
                  </button>
                </div>

                <div className="product-card__buy">
                  <button className="product-card__cart" type="button">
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
                <a className="product-card__name" href={product.href}>
                  {product.name}
                </a>
                <p className="product-card__price">
                  <Price price={product.price} compareAt={product.compareAt} compareClassName="is-compare" />
                </p>
                {product.colors && (
                  <ul className="product-card__colors" aria-label="Available colors">
                    {product.colors.map((color) => (
                      <li key={color} style={{ background: color }} />
                    ))}
                  </ul>
                )}
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
