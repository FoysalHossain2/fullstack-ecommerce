import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { PriceBounds, ShopFilters, ShopProduct, ShopView } from '@/api/content/types';

export type FilterListField = 'categories' | 'colors' | 'sizes' | 'brands' | 'stock';

interface UseShopFiltersOptions {
  products: ShopProduct[];
  priceBounds: PriceBounds;
  productsPerPage: number;
}

/**
 * Owns every piece of shop-browsing UI state (filters, sort, paging, view mode)
 * and derives the filtered/paged product list. Keeps the page component lean.
 */
export function useShopFilters({ products, priceBounds, productsPerPage }: UseShopFiltersOptions) {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');

  const createEmptyFilters = useCallback(
    (): ShopFilters => ({
      categories: [],
      colors: [],
      sizes: [],
      brands: [],
      stock: [],
      min: priceBounds.min,
      max: priceBounds.max,
    }),
    [priceBounds.min, priceBounds.max],
  );

  const [filters, setFilters] = useState<ShopFilters>(() => ({
    ...createEmptyFilters(),
    categories: initialCategory ? [initialCategory] : [],
  }));

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    setFilters((current) => ({
      ...current,
      categories: categoryParam ? [categoryParam] : [],
    }));
    setPage(1);
  }, [searchParams]);
  const [sort, setSortState] = useState('default');
  const [page, setPage] = useState(1);
  const [view, setView] = useState<ShopView>('grid');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const toggleFilter = useCallback((field: FilterListField, value: string) => {
    setFilters((current) => {
      const list = current[field];
      return {
        ...current,
        [field]: list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value],
      };
    });
    setPage(1);
  }, []);

  const changePrice = useCallback((min: number, max: number) => {
    setFilters((current) => ({ ...current, min, max }));
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(createEmptyFilters());
    setPage(1);
  }, [createEmptyFilters]);

  const setSort = useCallback((next: string) => {
    setSortState(next);
    setPage(1);
  }, []);

  const toggleSidebar = useCallback(() => setSidebarOpen((open) => !open), []);

  const filtered = useMemo(() => {
    const list = products.filter((product) => {
      if (filters.categories.length && !filters.categories.includes(product.category)) return false;
      if (filters.brands.length && !filters.brands.includes(product.brand)) return false;
      if (filters.sizes.length && !filters.sizes.some((size) => product.sizes.includes(size))) {
        return false;
      }
      if (
        filters.colors.length &&
        !filters.colors.some((color) => product.variants.some((variant) => variant.name === color))
      ) {
        return false;
      }
      if (product.price < filters.min || product.price > filters.max) return false;
      if (filters.stock.length === 1) {
        const wantsInStock = filters.stock[0] === 'in';
        if (product.inStock !== wantsInStock) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products, filters, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / productsPerPage));
  const currentPage = Math.min(page, pageCount);
  const visibleProducts = filtered.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage,
  );

  return {
    filters,
    filtered,
    sort,
    page,
    currentPage,
    pageCount,
    view,
    visibleProducts,
    sidebarOpen,
    filtersOpen,
    setView,
    setPage,
    setSort,
    setSidebarOpen,
    setFiltersOpen,
    toggleSidebar,
    toggleFilter,
    changePrice,
    resetFilters,
  };
}
