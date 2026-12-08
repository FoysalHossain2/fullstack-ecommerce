import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type PanInfo,
  type Variants,
} from 'framer-motion';
import { ArrowUpRightIcon } from '../../icons';
import type { HeroSlide } from '@/api/content/types';
import './HeroSlider.css';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const AUTOPLAY_MS = 7000;
const DRAG_THRESHOLD = 70;

const copyVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.2 } },
};

/* Text enters from the left and settles to the right. */
const itemVariants: Variants = {
  hidden: { opacity: 0, x: -56 },
  show: { opacity: 1, x: 0, transition: { duration: 0.85, ease: EASE } },
};

export interface HeroSliderProps {
  slides: HeroSlide[];
}

export default function HeroSlider({ slides }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Scroll-linked parallax: the photography drifts down as the hero leaves the viewport.
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  const slide = slides[index];

  useEffect(() => {
    if (paused || reducedMotion) return undefined;

    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, AUTOPLAY_MS);

    return () => window.clearTimeout(timer);
  }, [index, paused, reducedMotion, slides.length]);

  const goTo = (next: number) => setIndex((next + slides.length) % slides.length);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -DRAG_THRESHOLD) goTo(index + 1);
    else if (info.offset.x > DRAG_THRESHOLD) goTo(index - 1);
  };

  return (
    <section
      className="hero-slider"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        className="hero-slider__stage"
        ref={stageRef}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.08}
        onDragEnd={handleDragEnd}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.id}
            className="hero-slide"
            initial={{ opacity: 0, x: reducedMotion ? 0 : '-6%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reducedMotion ? 0 : '6%' }}
            transition={{ duration: 0.95, ease: EASE }}
            aria-live="polite"
          >
            {slide.panels.map((panel, panelIndex) => (
              <figure
                className={`hero-panel${panelIndex > 0 ? ' hero-panel--secondary' : ''}`}
                key={panel.image}
              >
                <motion.div
                  className="hero-panel__media"
                  style={reducedMotion ? undefined : { y: parallaxY }}
                >
                  <motion.img
                    src={panel.image}
                    alt={panel.alt}
                    draggable="false"
                    initial={{ scale: 1.14, x: reducedMotion ? 0 : '-4%' }}
                    animate={{ scale: 1, x: 0 }}
                    transition={{ duration: 1.9, ease: EASE }}
                  />
                </motion.div>
                <span className="hero-panel__shade" aria-hidden="true" />
              </figure>
            ))}

            <motion.div className="hero-copy" variants={copyVariants} initial="hidden" animate="show">
              <motion.p className="hero-copy__eyebrow" variants={itemVariants}>
                {slide.eyebrow}
              </motion.p>

              <motion.h1 className="hero-copy__title" variants={itemVariants}>
                {slide.title.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </motion.h1>

              <motion.div variants={itemVariants}>
                <Link className="hero-copy__cta" to={slide.cta.href}>
                  {slide.cta.label}
                  <ArrowUpRightIcon size={17} />
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="hero-dots" role="tablist" aria-label="Choose a slide">
          {slides.map((item, dotIndex) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={dotIndex === index}
              aria-label={`Show slide ${dotIndex + 1}: ${item.title.join(' ')}`}
              className={`hero-dot${dotIndex === index ? ' is-active' : ''}`}
              onClick={() => setIndex(dotIndex)}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
