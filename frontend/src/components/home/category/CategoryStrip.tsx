import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HangerDressIcon,
  HandbagIcon,
  HatIcon,
  HeelIcon,
  JacketIcon,
  ToteIcon,
  TshirtIcon,
  type IconProps,
} from '../../icons';
import type { CategoryCircle, CategoryIconKey } from '@/api/content/types';
import './CategoryStrip.css';

const icons: Record<CategoryIconKey, ComponentType<IconProps>> = {
  handbag: HandbagIcon,
  jacket: JacketIcon,
  dress: HangerDressIcon,
  tshirt: TshirtIcon,
  heel: HeelIcon,
  tote: ToteIcon,
  hat: HatIcon,
};

export interface CategoryStripProps {
  categories: CategoryCircle[];
}

export default function CategoryStrip({ categories }: CategoryStripProps) {
  return (
    <section className="cat-strip" aria-label="Shop by category">
      <div className="container">
        <motion.div
          className="cat-strip__card"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <ul className="cat-strip__list">
            {categories.map((item) => {
              const Icon = item.icon ? icons[item.icon] : null;
              const isSale = item.variant === 'sale';

              return (
                <li className="cat-item" key={item.name}>
                  <Link className="cat-item__link" to={item.href}>
                    <span className={`cat-item__thumb${isSale ? ' cat-item__thumb--sale' : ''}`}>
                      {isSale ? (
                        <span className="cat-item__sale">Sale</span>
                      ) : Icon ? (
                        <Icon />
                      ) : null}
                    </span>
                    <span className="cat-item__label">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
