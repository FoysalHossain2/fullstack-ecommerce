import { useState } from 'react';
import { Link } from 'react-router-dom';
import TopBar from './TopBar';
import SearchBar, { type SearchPayload } from './SearchBar';
import MainNav from './MainNav';
import AuthModal from './AuthModal';
import { CartIcon, HeartIcon, PhoneIcon, UserIcon } from '../icons';
import type { AnchorLink, NavItem, PhoneLink } from '@/api/content/types';
import './Header.css';

export interface HeaderProps {
  nav: NavItem[];
  topbarLinks: AnchorLink[];
  languages: string[];
  currencies: string[];
  searchCategories: string[];
  storePhone: PhoneLink;
  cart: { count: number; total: number };
  onSearch?: (payload: SearchPayload) => void;
}

export default function Header({
  nav,
  topbarLinks,
  languages,
  currencies,
  searchCategories,
  storePhone,
  cart,
  onSearch,
}: HeaderProps) {
  const [authOpen, setAuthOpen] = useState(false);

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
              <a className="icon-btn" href="#wishlist" aria-label="View wishlist">
                <HeartIcon size={19} />
              </a>
              <button
                type="button"
                className="icon-btn header-account"
                onClick={() => setAuthOpen(true)}
                aria-label="Log in or register"
                aria-haspopup="dialog"
              >
                <UserIcon size={19} />
              </button>

              <span className="header-tools__divider" aria-hidden="true" />

              <a className="header-cart" href="#cart">
                <span className="header-cart__icon">
                  <CartIcon size={20} />
                  {cart.count > 0 && <span className="header-cart__badge">{cart.count}</span>}
                </span>
                <span className="header-cart__text">
                  <small>Your cart,</small>
                  <strong>${cart.total.toFixed(2)}</strong>
                </span>
              </a>
            </div>
          </div>
        </div>
      </header>

      <MainNav items={nav} />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
