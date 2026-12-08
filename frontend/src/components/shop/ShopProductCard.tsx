import { useNavigate } from 'react-router-dom';
import ProductCard from '../common/ProductCard';
import { useStore } from '@/context/StoreContext';
import type { ShopProduct, ShopView } from '@/api/content/types';

export interface ShopProductCardProps {
  product: ShopProduct;
  view?: ShopView;
  onQuickView: (product: ShopProduct, variantIndex?: number) => void;
}

/**
 * Shop adapter for the shared product card. Clicking the eye icon opens the
 * right-side Quick View drawer; clicking the card navigates to the product
 * details page; Add to Cart & Wishlist connect directly to StoreContext.
 */
export default function ShopProductCard({ product, view = 'grid', onQuickView }: ShopProductCardProps) {
  const navigate = useNavigate();
  const { addToCart, isWishlisted, toggleWishlist } = useStore();

  const quickView = (variantIndex: number) => onQuickView(product, variantIndex);
  const openDetails = (variantIndex: number) => {
    const slugOrId = product.slug ?? product.id;
    navigate(`/product/${encodeURIComponent(slugOrId)}`, {
      state: { variantIndex },
    });
  };

  const handleAddToCart = (variantIndex: number) => {
    const variant = product.variants[variantIndex] ?? product.variants[0];
    if (!variant || !product.inStock) return;
    const soldOut = product.soldOutSizes ?? [];
    const defaultSize =
      product.sizes.find((s) => !soldOut.includes(s)) ?? product.sizes[0];
    addToCart({
      id: product.id,
      ...(product.slug ? { slug: product.slug } : {}),
      name: product.name,
      category: product.category,
      price: product.price,
      ...(product.compareAt !== undefined ? { compareAt: product.compareAt } : {}),
      image: variant.image,
      color: variant.name,
      ...(defaultSize ? { size: defaultSize } : {}),
      quantity: 1,
    });
  };

  const handleToggleWishlist = (variantIndex: number) => {
    const variant = product.variants[variantIndex] ?? product.variants[0];
    if (!variant) return;
    const soldOut = product.soldOutSizes ?? [];
    const defaultSize =
      product.sizes.find((s) => !soldOut.includes(s)) ?? product.sizes[0];
    toggleWishlist({
      id: product.id,
      ...(product.slug ? { slug: product.slug } : {}),
      name: product.name,
      category: product.category,
      price: product.price,
      ...(product.compareAt !== undefined ? { compareAt: product.compareAt } : {}),
      image: variant.image,
      color: variant.name,
      ...(defaultSize ? { size: defaultSize } : {}),
      inStock: product.inStock,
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
      wished={isWishlisted(product.id)}
      onToggleWishlist={handleToggleWishlist}
      onOpen={openDetails}
      onQuickView={quickView}
      onAddToCart={handleAddToCart}
    />
  );
}
