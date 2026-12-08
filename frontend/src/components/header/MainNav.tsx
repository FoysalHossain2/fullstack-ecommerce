import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CloseIcon, MenuIcon } from '../icons';
import type { NavItem } from '@/api/content/types';

export interface MainNavProps {
  items: NavItem[];
}

export default function MainNav({ items }: MainNavProps) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Hash links are in-page anchors, not primary routes, so they never show as active.
  const isActive = (to: string) => {
    if (to.includes('#')) return false;
    const path = to.split('?')[0];
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <nav className="nav" aria-label="Primary">
      <div className="container nav__inner">
        <button
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="primary-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        </button>

        <ul className={`nav__list${open ? ' is-open' : ''}`} id="primary-menu">
          {items.map((item) => {
            const active = isActive(item.to);

            return (
              <li key={item.label}>
                <Link
                  className={`nav__link${active ? ' is-active' : ''}`}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <Link className="nav__promo" to="/shop" onClick={() => setOpen(false)}>
          <span>Get 30% Discount Now</span>
          <span className="nav__promo-pill">SALE</span>
        </Link>
      </div>
    </nav>
  );
}
