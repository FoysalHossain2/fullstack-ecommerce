import { Link } from 'react-router-dom';
import { ChevronRightIcon } from '../icons';
import type { ShopBanner as ShopBannerContent } from '@/api/content/types';

export interface ShopBannerProps {
  page: ShopBannerContent;
}

export default function ShopBanner({ page }: ShopBannerProps) {
  return (
    <section className="relative overflow-hidden bg-[#f5f0e9]">
      <img
        src={page.image}
        alt=""
        aria-hidden="true"
        draggable="false"
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[44%] max-w-[560px] object-cover object-center sm:block"
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] max-w-[660px] bg-gradient-to-r from-[#f5f0e9] via-[#f5f0e9]/30 to-transparent sm:block" />

      <div className="relative mx-auto flex min-h-[168px] max-w-[1480px] items-center justify-center px-[18px] py-10 sm:px-7 lg:min-h-[210px]">
        <div className="text-center">
          <h1 className="text-[clamp(28px,4vw,40px)] leading-tight font-medium tracking-[-0.01em] text-ink">
            {page.title}
          </h1>
          <p className="mt-1.5 text-[13px] text-muted-2">{page.subtitle}</p>

          <nav
            aria-label="Breadcrumb"
            className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[12.5px] text-muted-2"
          >
            {page.breadcrumbs.map((crumb, index) => {
              const isLast = index === page.breadcrumbs.length - 1;

              return (
                <span key={crumb.label} className="flex items-center gap-1.5">
                  {index > 0 && <ChevronRightIcon size={12} className="text-muted" />}
                  {crumb.href && !isLast ? (
                    <Link to={crumb.href} className="transition-colors hover:text-brand">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={isLast ? 'text-ink' : undefined}>{crumb.label}</span>
                  )}
                </span>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}
