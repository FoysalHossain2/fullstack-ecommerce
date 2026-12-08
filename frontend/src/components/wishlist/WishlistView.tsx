import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeading from '../common/PageHeading';
import { CloseIcon, HeartIcon } from '../icons';
import { useStore } from '@/context/StoreContext';
import { useShopContent } from '@/hooks/useShopContent';
import { formatMoney } from '@/lib/format';
import type { WishlistItem } from '@/context/StoreContext';
import './WishlistView.css';

/** Wishlist table — remove rows, move items to the cart, link to details. */
export default function WishlistView() {
  const { wishlist, removeFromWishlist, addToCart } = useStore();
  const { data: shopData } = useShopContent();

  const [addedId, setAddedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const categoryLabel = (item: WishlistItem) =>
    shopData?.categoryLabels[item.category ?? ''] ?? 'Roiser';

  const productHref = (item: WishlistItem) =>
    `/product/${encodeURIComponent(item.slug ?? item.id)}`;

  const handleAddToCart = (item: WishlistItem) => {
    if (!item.inStock) return;

    addToCart(
      {
        id: item.id,
        ...(item.slug ? { slug: item.slug } : {}),
        name: item.name,
        ...(item.category ? { category: item.category } : {}),
        price: item.price,
        ...(item.compareAt !== undefined ? { compareAt: item.compareAt } : {}),
        image: item.image,
        ...(item.color ? { color: item.color } : {}),
        ...(item.size ? { size: item.size } : {}),
        quantity: 1,
      },
      false,
    );

    setAddedId(item.id);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAddedId(null), 1600);
  };

  const count = wishlist.length;

  return (
    <>
      <PageHeading
        title="Wishlist"
        subtitle={count > 0 ? `${count} saved ${count === 1 ? 'piece' : 'pieces'}` : undefined}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Wishlist' }]}
      />

      <section className="wishlist">
        <div className="container">
          {count === 0 ? (
            <div className="wl-empty">
              <span className="wl-empty__icon" aria-hidden="true">
                <HeartIcon size={26} />
              </span>
              <h2 className="wl-empty__title">Your wishlist is empty</h2>
              <p className="wl-empty__text">
                Tap the heart on any product to keep it here while you decide.
              </p>
              <Link className="wl-btn wl-btn--dark" to="/shop">
                Browse the shop
              </Link>
            </div>
          ) : (
            <div className="wl-table">
              <div className="wl-head" aria-hidden="true">
                <span />
                <span />
                <span>Product Name</span>
                <span>Price</span>
                <span>Stock Status</span>
                <span />
              </div>

              <ul className="wl-rows" aria-label="Saved products">
                {wishlist.map((item) => (
                  <li className="wl-row" key={item.id}>
                    <button
                      type="button"
                      className="wl-remove"
                      onClick={() => removeFromWishlist(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <CloseIcon size={13} />
                    </button>

                    <Link className="wl-thumb" to={productHref(item)} tabIndex={-1} aria-hidden="true">
                      <img src={item.image} alt="" loading="lazy" />
                    </Link>

                    <div className="wl-info">
                      <p className="wl-cat">{categoryLabel(item)}</p>
                      <Link className="wl-name" to={productHref(item)}>
                        {item.name}
                      </Link>
                      {(item.color || item.size) && (
                        <p className="wl-meta">
                          {[item.color, item.size].filter(Boolean).join(' / ')}
                        </p>
                      )}
                    </div>

                    <p className="wl-price">{formatMoney(item.price)}</p>

                    <p className={`wl-stock ${item.inStock ? 'is-in' : 'is-out'}`}>
                      {item.inStock ? 'In stock' : 'Out of stock'}
                    </p>

                    <button
                      type="button"
                      className={`wl-add${addedId === item.id ? ' is-added' : ''}`}
                      onClick={() => handleAddToCart(item)}
                      disabled={!item.inStock}
                      aria-label={`Add ${item.name} to cart`}
                    >
                      {addedId === item.id ? 'Added ✓' : 'Add to Cart'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
