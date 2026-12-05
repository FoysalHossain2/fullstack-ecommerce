import { Link } from 'react-router-dom';
import robotArt from '@/assets/notfound-robot.png';
import './ErrorHero.css';

export interface ErrorHeroProps {
  /** Big numerals behind the mascot — "404" for missing pages, "500" for failures. */
  code?: string;
  /** Headline below the oversized "Oops!". */
  lead: string;
  /** Supporting sentence. */
  message: string;
  /** When provided, the primary action retries instead of linking home. */
  onRetry?: () => void;
}

const CODE_LABEL: Record<string, string> = {
  '404': 'Error 404, page not found',
  '500': 'Error 500, server error',
};

/**
 * Shared fallback hero — used by unknown routes (404), failed content loads,
 * and router-level render errors. Stacked on small screens, split from 1024px.
 */
export default function ErrorHero({ code = '404', lead, message, onRetry }: ErrorHeroProps) {
  return (
    <section className="eh">
      <div className="container eh__inner">
        <div className="eh__art">
          <h1 className="eh__eyebrow">
            Oops!
            <span className="visually-hidden"> — {CODE_LABEL[code] ?? `Error ${code}`}</span>
          </h1>
          <p className="eh__code" aria-hidden="true">
            {code}
          </p>
          <img className="eh__robot" src={robotArt} alt="" aria-hidden="true" draggable={false} />
        </div>

        <div className="eh__copy">
          <p className="eh__title" aria-hidden="true">
            Oops!
          </p>
          <h2 className="eh__lead">{lead}</h2>
          <p className="eh__text">{message}</p>

          <div className="eh__actions">
            {onRetry ? (
              <>
                <button type="button" onClick={onRetry} className="eh__cta">
                  Try Again
                </button>
                <Link to="/" className="eh__link">
                  Back to homepage
                </Link>
              </>
            ) : (
              <Link to="/" className="eh__cta">
                Back To Homepage
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}