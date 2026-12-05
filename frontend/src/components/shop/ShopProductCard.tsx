import ProductCard from '../common/ProductCard';
import type { ShopProduct, ShopView } from '@/api/content/types';

export interface ShopProductCardProps {
  product: ShopProduct;
  view?: ShopView;
  onQuickView: (product: ShopProduct, variantIndex?: number) => void;
}

/**
 * Shop adapter for the shared product card. The card itself stays product-shape
 * agnostic; here every action (open, add to cart) routes to the quick view.
 */
export default function ShopProductCard({ product, view = 'grid', onQuickView }: ShopProductCardProps) {
  const open = (variantIndex: number) => onQuickView(product, variantIndex);

  return (
    <ProductCard
      name={product.name}
      price={product.price}
      compareAt={product.compareAt}
      badge={product.badge}
      inStock={product.inStock}
      rating={product.rating}
      reviews={product.reviews}
      description={product.description}
      variants={product.variants}
      layout={view}
      onOpen={open}
      onAddToCart={open}
    />
  );
}
