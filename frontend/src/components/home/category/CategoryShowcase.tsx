import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRightIcon } from '../../icons';
import type { CategoryCard } from '@/api/content/types';
import './CategoryShowcase.css';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface CategoryShowcaseProps {
  cards: CategoryCard[];
}

export default function CategoryShowcase({ cards }: CategoryShowcaseProps) {
  return (
    <section className="showcase" id="categories" aria-labelledby="showcase-title">
      <div className="container">
        <motion.header
          className="showcase__head"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div>
            <p className="showcase__eyebrow">Shop by category</p>
            <h2 className="showcase__title" id="showcase-title">
              Find Your
              <br />
              Perfect Style
            </h2>
          </div>

          <Link className="showcase__all" to="/shop">
            View All Categories
            <ArrowRightIcon size={17} />
          </Link>
        </motion.header>

        <ul className="showcase__grid">
          {cards.map((card, index) => (
            <motion.li
              className="cat-card"
              key={card.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.75, ease: EASE, delay: index * 0.08 }}
            >
              <Link className="cat-card__link" to={card.href}>
                <img
                  className="cat-card__image"
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  draggable="false"
                />
                <span className="cat-card__shade" aria-hidden="true" />
                <span className="cat-card__content">
                  <span className="cat-card__title">{card.title}</span>
                  <span className="cat-card__cta">
                    Explore Now
                    <ArrowRightIcon size={16} />
                  </span>
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
