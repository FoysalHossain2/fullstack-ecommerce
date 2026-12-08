import { useState } from 'react';
import { Link } from 'react-router-dom';
import DropdownMenu from '../DropdownMenu';
import type { AnchorLink } from '@/api/content/types';

export interface TopBarProps {
  links: AnchorLink[];
  languages: string[];
  currencies: string[];
}

export default function TopBar({ links, languages, currencies }: TopBarProps) {
  const [language, setLanguage] = useState(languages[0]);
  const [currency, setCurrency] = useState(currencies[0]);

  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <ul className="topbar__links">
          {links.map((link) => (
            <li key={link.label}>
              <Link to={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>

        <p className="topbar__promo">Free shipping for all orders of 150$</p>

        <div className="topbar__meta">
          <a className="topbar__location" href="#stores">
            Store Location
          </a>
          <DropdownMenu label="Language" items={languages} current={language} onSelect={setLanguage} />
          <DropdownMenu label="Currency" items={currencies} current={currency} onSelect={setCurrency} />
        </div>
      </div>
    </div>
  );
}
