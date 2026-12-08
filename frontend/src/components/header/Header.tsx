import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TopBar from './TopBar';
import SearchBar, { type SearchPayload } from './SearchBar';
import MainNav from './MainNav';
import AuthModal from './AuthModal';
import CartDrawer from '../shop/CartDrawer';
import { CartIcon, HeartIcon, PhoneIcon, UserIcon } from '../icons';
import { useStore } from '@/context/StoreContext';
import {
  AUTH_CHANGED_EVENT,
  AUTH_USER_STORAGE_KEY,
  OPEN_AUTH_EVENT,
  readStoredUser,
  type StoredUser,
} from '@/lib/storedUser';
import type { AnchorLink, NavItem, PhoneLink } from '@/api/content/types';
import './Header.css';

function getAvatarDataUri(name: string): string {
  const initial = (name.trim().charAt(0) || 'U').toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#14141e"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="16" font-weight="600">${initial}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface HeaderProps {
  nav: NavItem[];
  topbarLinks: AnchorLink[];
  languages: string[];
  currencies: string[];
  searchCategories: string[];
  storePhone: PhoneLink;
  onSearch?: (payload: SearchPayload) => void;
}

export default function Header({
  nav,
  topbarLinks,
  languages,
  currencies,
  searchCategories,
  storePhone,
  onSearch,
}: HeaderProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const [authUser, setAuthUser] = useState<StoredUser | null>(() => readStoredUser());
  const [menuOpen, setMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const { cartCount, cartTotal, setCartOpen, wishlist } = useStore();

  // Other screens (e.g. checkout's "Click here to login") ask for the modal via an event.
  useEffect(() => {
    const openAuth = () => setAuthOpen(true);
    window.addEventListener(OPEN_AUTH_EVENT, openAuth);
    return () => window.removeEventListener(OPEN_AUTH_EVENT, openAuth);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await fetch('/api/v1/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Clear local session even if network request fails
    }
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    setAuthUser(null);
  };

  return (
    <>
      {/* MainNav sits outside <header> so its sticky positioning is not clipped
          by the header's own height. */}
      <header className="site-header">
        <TopBar links={topbarLinks} languages={languages} currencies={currencies} />

        <div className="header-main">
          <div className="container header-main__inner">
            <Link className="brand" to="/" aria-label="Roiser — home">
              <CartIcon className="brand__mark" strokeWidth={2.2} />
              <span className="brand__name">ROISER</span>
            </Link>

            <SearchBar categories={searchCategories} onSubmit={onSearch} />

            <div className="header-tools">
              <div className="header-call">
                <span>Call Us Now:</span>
                <a href={storePhone.href}>{storePhone.label}</a>
              </div>

              <a className="icon-btn" href={storePhone.href} aria-label="Call us now">
                <PhoneIcon size={19} />
              </a>
              <Link className="icon-btn relative" to="/wishlist" aria-label="View wishlist">
                <HeartIcon size={19} />
                {wishlist.length > 0 && (
                  <span className="header-cart__badge">{wishlist.length}</span>
                )}
              </Link>
              {authUser ? (
                <div ref={accountRef} className="relative flex items-center gap-2">
                  <button
                    type="button"
                    className="icon-btn header-account overflow-hidden p-0"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label={`${authUser.name} account menu`}
                    aria-expanded={menuOpen}
                  >
                    <img
                      src={authUser.avatar || getAvatarDataUri(authUser.name)}
                      alt={authUser.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      aria-label="Account menu"
                      className="absolute top-[calc(100%+10px)] right-0 z-50 min-w-[190px] rounded-[10px] border border-line bg-white p-2 shadow-[0_14px_34px_rgba(20,20,30,0.14)]"
                    >
                      <div className="border-b border-line px-3 py-2">
                        <p className="truncate text-[13px] font-semibold text-ink">{authUser.name}</p>
                        <p className="truncate text-[11.5px] text-muted-2">{authUser.email}</p>
                      </div>
                      <Link
                        to="/shop"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="mt-1 block rounded-[6px] px-3 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-[#f4f3f1]"
                      >
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="block w-full rounded-[6px] px-3 py-2 text-left text-[13px] font-medium text-brand transition-colors hover:bg-[#fff5f5]"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="icon-btn header-account"
                  onClick={() => setAuthOpen(true)}
                  aria-label="Log in or register"
                  aria-haspopup="dialog"
                >
                  <UserIcon size={19} />
                </button>
              )}

              <span className="header-tools__divider" aria-hidden="true" />

              <button
                type="button"
                className="header-cart"
                onClick={() => setCartOpen(true)}
                aria-label="Open shopping cart"
              >
                <span className="header-cart__icon">
                  <CartIcon size={20} />
                  {cartCount > 0 && (
                    <span className="header-cart__badge">{cartCount > 99 ? '99+' : cartCount}</span>
                  )}
                </span>
                <span className="header-cart__text">
                  <small>Your cart,</small>
                  <strong>${cartTotal.toFixed(2)}</strong>
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <MainNav items={nav} />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(user) => {
          setAuthUser(user);
          setMenuOpen(false);
          window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
        }}
      />

      <CartDrawer />
    </>
  );
}
