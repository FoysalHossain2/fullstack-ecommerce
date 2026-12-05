import { useNavigate } from 'react-router-dom';
import ProductCard from '../common/ProductCard';
import type { ShopProduct, ShopView } from '@/api/content/types';

export interface ShopProductCardProps {
  product: ShopProduct;
  view?: ShopView;
  onQuickView: (product: ShopProduct, variantIndex?: number) => void;
}

/**
 * Shop adapter for the shared product card. Clicking the eye icon opens the
 * right-side Quick View drawer; clicking the card navigates to the product
 * details page.
 */
export default function ShopProductCard({ product, view = 'grid', onQuickView }: ShopProductCardProps) {
  const navigate = useNavigate();
  const quickView = (variantIndex: number) => onQuickView(product, variantIndex);
  const openDetails = (variantIndex: number) => {
    const slugOrId = product.slug ?? product.id;
    navigate(`/product/${encodeURIComponent(slugOrId)}`, {
      state: { variantIndex },
    });
  };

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
      onOpen={openDetails}
      onQuickView={quickView}
      onAddToCart={quickView}
    />
  );
}
