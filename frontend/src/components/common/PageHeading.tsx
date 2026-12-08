import { Link } from 'react-router-dom';
import { ChevronRightIcon } from '../icons';
import type { Breadcrumb } from '@/api/content/types';
import './PageHeading.css';

export interface PageHeadingProps {
  title: string;
  subtitle?: string;
  breadcrumbs: Breadcrumb[];
}

/**
 * Route-level page header: large title on the left, breadcrumb trail on the
 * right, sitting on the beige band with the thin concentric arcs used by the
 * checkout and wishlist references.
 */
export default function PageHeading({ title, subtitle, breadcrumbs }: PageHeadingProps) {
  return (
    <section className="page-heading">
      <span className="page-heading__arc page-heading__arc--wide" aria-hidden="true" />
      <span className="page-heading__arc page-heading__arc--tight" aria-hidden="true" />

      <div className="container page-heading__inner">
        <div className="page-heading__text">
          <h1 className="page-heading__title">{title}</h1>
          {subtitle && <p className="page-heading__subtitle">{subtitle}</p>}
        </div>

        <nav aria-label="Breadcrumb" className="page-heading__crumbs">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;

            return (
              <span key={`${crumb.label}-${index}`} className="page-heading__crumb">
                {index > 0 && <ChevronRightIcon size={11} className="page-heading__sep" />}
                {crumb.href && !isLast ? (
                  <Link to={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current={isLast ? 'page' : undefined}>{crumb.label}</span>
                )}
              </span>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
