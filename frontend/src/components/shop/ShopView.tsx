import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ShopBanner from './ShopBanner';
import FilterPanel from './FilterPanel';
import ShopProductCard from './ShopProductCard';
import QuickViewDrawer from './QuickViewDrawer';
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GridIcon,
  ListIcon,
  SlidersIcon,
} from '../icons';
import { useShopFilters } from '@/hooks/useShopFilters';
import type { ShopContent, ShopProduct } from '@/api/content/types';

interface QuickViewState {
  product: ShopProduct;
  variantIndex: number;
}

export interface ShopViewProps {
  /** Already-scoped catalogue: the shop page passes everything, audience pages pass their slice. */
  content: ShopContent;
}

/** Full shop browsing experience (banner, filters, grid/list, paging) for one catalogue. */
export default function ShopView({ content }: ShopViewProps) {
  const {
    filters,
    filtered,
    sort,
    currentPage,
    pageCount,
    view,
    visibleProducts,
    sidebarOpen,
    filtersOpen,
    setView,
    setPage,
    setSort,
    setFiltersOpen,
    toggleSidebar,
    toggleFilter,
    changePrice,
    resetFilters,
  } = useShopFilters({
    products: content.products,
    priceBounds: content.priceBounds,
    productsPerPage: content.productsPerPage,
  });

  const [quickView, setQuickView] = useState<QuickViewState | null>(null);
  const openQuickView = (product: ShopProduct, variantIndex = 0) => setQuickView({ product, variantIndex });
  const closeQuickView = useCallback(() => setQuickView(null), []);

  const filterPanel = (
    <FilterPanel
      filters={filters}
      resultCount={filtered.length}
      categories={content.categories}
      sizes={content.sizes}
      colors={content.colors}
      availability={content.availability}
      brands={content.brands}
      priceBounds={content.priceBounds}
      onToggle={toggleFilter}
      onStockToggle={(id) => toggleFilter('stock', id)}
      onPrice={changePrice}
      onReset={resetFilters}
    />
  );

  return (
    <div className="bg-white">
      <ShopBanner page={content.page} />

      <div className="mx-auto max-w-[1480px] px-[18px] pt-6 pb-14 sm:px-7 lg:pb-20">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line pb-4">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[12.5px] font-medium text-ink transition-colors hover:border-ink lg:hidden"
            >
              <SlidersIcon size={15} />
              Filters
            </button>

            <button
              type="button"
              onClick={toggleSidebar}
              aria-pressed={sidebarOpen}
              className="inline-flex items-center gap-2 text-[12.5px] font-medium text-ink transition-colors hover:text-brand"
            >
              <SlidersIcon size={15} />
              {sidebarOpen ? 'Hide Sidebar' : 'Shop with Sidebar'}
            </button>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setView('grid')}
                aria-label="Grid view"
                aria-pressed={view === 'grid'}
                className={`flex h-8 w-8 items-center justify-center rounded-[4px] transition-colors ${
                  view === 'grid' ? 'bg-[#f1efec] text-ink' : 'text-muted-2 hover:text-ink'
                }`}
              >
                <GridIcon size={17} />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                aria-label="List view"
                aria-pressed={view === 'list'}
                className={`flex h-8 w-8 items-center justify-center rounded-[4px] transition-colors ${
                  view === 'list' ? 'bg-[#f1efec] text-ink' : 'text-muted-2 hover:text-ink'
                }`}
              >
                <ListIcon size={17} />
              </button>
            </div>

            <div className="relative flex items-center gap-2">
              <span className="hidden text-[12.5px] text-muted-2 sm:inline">Sort by</span>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  aria-label="Sort products"
                  className="h-9 appearance-none rounded-full border border-line bg-white pr-8 pl-3.5 text-[12.5px] text-ink transition-colors hover:border-ink focus:border-ink focus:outline-none"
                >
                  {content.sortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon size={13} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink" />
              </div>
            </div>
          </div>
        </div>

        <div
          className={`mt-6 grid gap-8 ${
            sidebarOpen ? 'lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-10' : ''
          }`}
        >
          {sidebarOpen && <aside className="hidden lg:block">{filterPanel}</aside>}

          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[12.5px] text-muted-2">
                <span className="font-semibold text-ink">{filtered.length}</span> Results Found
              </p>
              {view === 'list' && (
                <p className="text-[12px] text-muted">
                  Showing {visibleProducts.length} of {filtered.length}
                </p>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="mt-10 flex flex-col items-center justify-center rounded-[6px] border border-dashed border-line px-6 py-16 text-center">
                <p className="text-[15px] font-medium text-ink">No products match these filters</p>
                <p className="mt-1.5 max-w-sm text-[13px] text-muted-2">
                  Try removing a filter or widening the price range to see more of the collection.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-ink-soft"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div
                className={
                  view === 'grid'
                    ? 'mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4'
                    : 'mt-5 flex flex-col gap-6'
                }
              >
                {visibleProducts.map((product) => (
                  <ShopProductCard
                    key={product.id}
                    product={product}
                    view={view}
                    onQuickView={openQuickView}
                  />
                ))}
              </div>
            )}

            {filtered.length > 0 && pageCount > 1 && (
              <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                  className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-line text-ink transition-colors enabled:hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeftIcon size={14} />
                </button>

                {Array.from({ length: pageCount }).map((_, index) => {
                  const pageNumber = index + 1;

                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setPage(pageNumber)}
                      aria-current={currentPage === pageNumber ? 'page' : undefined}
                      className={`h-9 w-9 rounded-[4px] border text-[12.5px] transition-colors ${
                        currentPage === pageNumber
                          ? 'border-ink bg-ink text-white'
                          : 'border-line text-ink hover:border-ink'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setPage(Math.min(pageCount, currentPage + 1))}
                  disabled={currentPage === pageCount}
                  aria-label="Next page"
                  className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-line text-ink transition-colors enabled:hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRightIcon size={14} />
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {filtersOpen && (
          <div className="fixed inset-0 z-[65] lg:hidden">
            <motion.div
              onClick={() => setFiltersOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/40"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Product filters"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 flex w-[88%] max-w-[340px] flex-col overflow-y-auto bg-white px-5 py-4 shadow-[20px_0_60px_rgba(20,20,30,0.18)]"
            >
              <div className="mb-5 flex items-center justify-between">
                <p className="text-[15px] font-medium text-ink">Filters</p>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Close filters"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink"
                >
                  <CloseIcon size={16} />
                </button>
              </div>

              {filterPanel}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <QuickViewDrawer
        product={quickView?.product ?? null}
        initialVariantIndex={quickView?.variantIndex ?? 0}
        categoryLabels={content.categoryLabels}
        onClose={closeQuickView}
      />
    </div>
  );
}
