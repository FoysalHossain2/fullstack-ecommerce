import ServiceHighlights from './ServiceHighlights';
import Newsletter from './Newsletter';
import PaymentMethods from './PaymentMethods';
import BackToTop from './BackToTop';
import { PhoneIcon } from '../icons';
import type { OpeningHour, PhoneLink, ServiceItem } from '@/api/content/types';
import './Footer.css';

export interface FooterProps {
  stores: string[];
  categories: string[];
  links: string[];
  openingHours: OpeningHour[];
  supportPhone: PhoneLink;
  services: ServiceItem[];
}

const toHref = (label: string) => `#${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

export default function Footer({ stores, categories, links, openingHours, supportPhone, services }: FooterProps) {
  return (
    <footer className="site-footer" id="contact">
      <ServiceHighlights services={services} />

      <div className="footer-main">
        <div className="container footer-grid">
          <section className="footer-col footer-col--about">
            <h3 className="footer-col__title">About Store</h3>

            <div className="store-contact">
              <span className="store-contact__icon">
                <PhoneIcon size={19} />
              </span>
              <div>
                <small>Have Question? Call Us 24/7</small>
                <a href={supportPhone.href}>{supportPhone.label}</a>
              </div>
            </div>

            <ul className="store-hours">
              {openingHours.map((item) => (
                <li key={item.day}>
                  <span>{item.day}</span>
                  <strong>{item.time}</strong>
                </li>
              ))}
            </ul>
          </section>

          <nav className="footer-col" aria-label="Our stores">
            <h3 className="footer-col__title">Our Stores</h3>
            <ul className="footer-links">
              {stores.map((store) => (
                <li key={store}>
                  <a href="#stores">{store}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Shop categories">
            <h3 className="footer-col__title">Shop Categories</h3>
            <ul className="footer-links">
              {categories.map((category) => (
                <li key={category}>
                  <a href="#shop">{category}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Useful links">
            <h3 className="footer-col__title">Useful Links</h3>
            <ul className="footer-links">
              {links.map((link) => (
                <li key={link}>
                  <a href={toHref(link)}>{link}</a>
                </li>
              ))}
            </ul>
          </nav>

          <section className="footer-col footer-col--newsletter">
            <h3 className="footer-col__title">Our Newsletter</h3>
            <Newsletter />
          </section>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom__inner">
          <PaymentMethods />
          <p className="copyright">
            Copyright &amp; Design 2024 <span>©Roiser.</span> All Right Reserved
          </p>
        </div>
      </div>

      <BackToTop />
    </footer>
  );
}
