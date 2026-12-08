import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CloseIcon, MinusIcon, PlusIcon } from '../icons';
import { useStore } from '@/context/StoreContext';
import { formatMoney } from '@/lib/format';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const FREE_SHIPPING_THRESHOLD = 150;

export default function CartDrawer() {
  const { cart, cartCount, cartTotal, cartOpen, setCartOpen, updateQuantity, removeFromCart } =
    useStore();

  useEffect(() => {
    if (!cartOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [cartOpen, setCartOpen]);

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartTotal);
  const progress = Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[75]">
          <motion.div
            onClick={() => setCartOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[430px] flex-col bg-white shadow-[-20px_0_60px_rgba(20,20,30,0.18)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <p className="text-[17px] font-medium text-ink">Shopping Cart ({cartCount})</p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f2f4] text-ink transition-colors hover:bg-line"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            {/* Free shipping bar */}
            <div className="border-b border-line bg-[#faf9f8] px-6 py-3.5">
              <p className="text-[12.5px] text-ink">
                {remainingForFreeShipping === 0
                  ? 'You unlocked Free Shipping!'
                  : `Add ${formatMoney(remainingForFreeShipping)} more to get Free Shipping`}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-brand transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="text-[15px] font-medium text-ink">Your cart is empty</p>
                  <p className="mt-1.5 text-[13px] text-muted-2">
                    Add items from the shop or your wishlist to get started.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-ink-soft"
                  >
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {cart.map((item) => (
                    <li key={item.key} className="flex gap-4 py-4">
                      <Link
                        to={`/product/${encodeURIComponent(item.slug ?? item.id)}`}
                        onClick={() => setCartOpen(false)}
                        className="h-24 w-20 shrink-0 overflow-hidden rounded-[6px] bg-[#f4f3f1]"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${encodeURIComponent(item.slug ?? item.id)}`}
                            onClick={() => setCartOpen(false)}
                            className="truncate text-[14px] font-medium text-ink hover:text-brand"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-muted-2 transition-colors hover:text-brand"
                          >
                            <CloseIcon size={14} />
                          </button>
                        </div>

                        {(item.color || item.size) && (
                          <p className="mt-0.5 text-[12px] text-muted-2">
                            {[item.color, item.size].filter(Boolean).join(' / ')}
                          </p>
                        )}

                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center gap-2 rounded-full border border-line px-2.5 py-1">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="text-ink hover:text-brand"
                            >
                              <MinusIcon size={12} />
                            </button>
                            <span className="min-w-[18px] text-center text-[12.5px] font-medium text-ink">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, 1)}
                              aria-label="Increase quantity"
                              className="text-ink hover:text-brand"
                            >
                              <PlusIcon size={12} />
                            </button>
                          </div>

                          <p className="text-[14px] font-semibold text-ink">
                            {formatMoney(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-line bg-[#faf9f8] px-6 py-5">
                <div className="flex items-center justify-between text-[15px]">
                  <span className="font-medium text-ink">Subtotal</span>
                  <span className="text-[18px] font-semibold text-ink">
                    {formatMoney(cartTotal)}
                  </span>
                </div>
                <div className="mt-4 flex flex-col gap-2.5">
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="flex h-11 items-center justify-center rounded-full bg-brand text-[12px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#c52825]"
                  >
                    Proceed to Checkout
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setCartOpen(false)}
                    className="flex h-11 items-center justify-center rounded-full border border-line bg-white text-[12px] font-semibold tracking-[0.12em] text-ink uppercase transition-colors hover:border-ink"
                  >
                    View Wishlist
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
