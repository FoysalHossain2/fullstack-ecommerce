import { useRef, useState, type FocusEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { ArrowUpRightIcon } from '../../icons';
import { Price } from '../../common/Price';
import type { SpotlightItem } from '@/api/content/types';
import './CollectionSpotlight.css';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface CollectionSpotlightProps {
  items: SpotlightItem[];
}

export default function CollectionSpotlight({ items }: CollectionSpotlightProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? '');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previewX = useMotionValue(0);
  const previewY = useMotionValue(0);

  const active = items.find((item) => item.id === activeId) ?? items[0];
  const preview = items.find((item) => item.id === previewId) ?? null;

  if (!active) return null;

  const positionPreview = (item: SpotlightItem, clientX: number, clientY: number) => {
    const wrap = listRef.current;
    if (!wrap) return;

    const rect = wrap.getBoundingClientRect();
    const maxX = Math.max(rect.width - 172, 0);
    const maxY = Math.max(rect.height - 214, 0);

    previewX.set(Math.min(Math.max(clientX - rect.left + 24, 0), maxX));
    previewY.set(Math.min(Math.max(clientY - rect.top - 104, 0), maxY));
    setPreviewId(item.id);
    setActiveId(item.id);
  };

  const handlePointer = (event: ReactMouseEvent<HTMLAnchorElement>, item: SpotlightItem) => {
    positionPreview(item, event.clientX, event.clientY);
  };

  const handleFocus = (event: FocusEvent<HTMLAnchorElement>, item: SpotlightItem) => {
    const rect = event.currentTarget.getBoundingClientRect();
    positionPreview(item, rect.right - 70, rect.top + rect.height / 2);
  };

  return (
    <section className="spotlight" id="fall-collection" aria-labelledby="spotlight-title">
      <div className="container">
        <div className="spotlight__inner">
          <motion.div
            className="spotlight__copy"
            initial={{ opacity: 0, x: -44 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <h2 className="spotlight__title" id="spotlight-title">
              Turn Heads Everywhere: Discover
              <br />
              The Latest Fall Collection
            </h2>
            <p className="spotlight__lede">Browse our Top Trending: the hottest picks loved by all.</p>

            <div className="spotlight__list" ref={listRef} onMouseLeave={() => setPreviewId(null)}>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <a
                      className={`spotlight__row${activeId === item.id ? ' is-active' : ''}`}
                      href={item.href}
                      onMouseEnter={(event) => handlePointer(event, item)}
                      onMouseMove={(event) => handlePointer(event, item)}
                      onFocus={(event) => handleFocus(event, item)}
                    >
                      <span className="spotlight__row-name">{item.name}</span>
                      <span className="spotlight__row-meta">
                        <span className="spotlight__row-more">More</span>
                        <ArrowUpRightIcon size={19} />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <AnimatePresence>
                {preview && (
                  <motion.div
                    className="spotlight__preview"
                    style={{ x: previewX, y: previewY }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    aria-hidden="true"
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.img
                        key={preview.id}
                        src={preview.image}
                        alt=""
                        initial={{ opacity: 0, x: -42 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 28 }}
                        transition={{ duration: 0.38, ease: EASE }}
                        draggable="false"
                      />
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a className="spotlight__all" href="#all-collection">
              View All Collection
            </a>
          </motion.div>

          <motion.div
            className="spotlight__stage"
            initial={{ opacity: 0, x: 44 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                className="spotlight__stage-image"
                key={active.id}
                src={active.image}
                alt={active.alt}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: EASE }}
                draggable="false"
              />
            </AnimatePresence>

            {active.badge && <span className="spotlight__badge">{active.badge}</span>}

            <div className="spotlight__card">
              <div className="spotlight__card-info">
                <p className="spotlight__card-name">{active.name}</p>
                <p className="spotlight__card-price">
                  <Price price={active.price} compareAt={active.compareAt} compareClassName="is-compare" />
                </p>
              </div>
              <button className="spotlight__quick" type="button">
                Quick View
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
