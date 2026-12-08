import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const CART_STORAGE_KEY = 'roiser_cart';
const WISHLIST_STORAGE_KEY = 'roiser_wishlist';

export interface CartItem {
  key: string;
  id: string;
  slug?: string;
  name: string;
  category?: string;
  price: number;
  compareAt?: number;
  image: string;
  color?: string;
  size?: string;
  quantity: number;
}

export interface WishlistItem {
  id: string;
  slug?: string;
  name: string;
  category?: string;
  price: number;
  compareAt?: number;
  image: string;
  color?: string;
  size?: string;
  inStock: boolean;
}

export interface AddToCartInput {
  id: string;
  slug?: string;
  name: string;
  category?: string;
  price: number;
  compareAt?: number;
  image: string;
  color?: string;
  size?: string;
  quantity?: number;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: AddToCartInput, openDrawer?: boolean) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  wishlist: WishlistItem[];
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function buildCartKey(id: string, color?: string, size?: string): string {
  return `${id}::${color ?? ''}::${size ?? ''}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() =>
    readStorage<WishlistItem[]>(WISHLIST_STORAGE_KEY, []),
  );
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  const addToCart = useCallback((input: AddToCartInput, openDrawer = true) => {
    const qty = Math.max(1, input.quantity ?? 1);
    const key = buildCartKey(input.id, input.color, input.size);

    setCart((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) {
        return current.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(99, item.quantity + qty) } : item,
        );
      }
      return [
        ...current,
        {
          key,
          id: input.id,
          ...(input.slug ? { slug: input.slug } : {}),
          name: input.name,
          ...(input.category ? { category: input.category } : {}),
          price: input.price,
          ...(input.compareAt !== undefined ? { compareAt: input.compareAt } : {}),
          image: input.image,
          ...(input.color ? { color: input.color } : {}),
          ...(input.size ? { size: input.size } : {}),
          quantity: qty,
        },
      ];
    });

    if (openDrawer) {
      setCartOpen(true);
    }
  }, []);

  const updateQuantity = useCallback((key: string, delta: number) => {
    setCart((current) =>
      current
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isWishlisted = useCallback(
    (id: string) => wishlist.some((item) => item.id === id),
    [wishlist],
  );

  const toggleWishlist = useCallback((item: WishlistItem) => {
    setWishlist((current) =>
      current.some((entry) => entry.id === item.id)
        ? current.filter((entry) => entry.id !== item.id)
        : [item, ...current],
    );
  }, []);

  const removeFromWishlist = useCallback((id: string) => {
    setWishlist((current) => current.filter((item) => item.id !== id));
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount,
      cartTotal,
      cartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
    }),
    [
      cart,
      cartCount,
      cartTotal,
      cartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
