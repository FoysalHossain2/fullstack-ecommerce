import type { ChangeEvent, ReactNode } from 'react';
import type { FilterListField } from '@/hooks/useShopFilters';
import type {
  FilterAvailability,
  FilterBrand,
  FilterCategory,
  FilterColor,
  PriceBounds,
  ShopFilters,
} from '@/api/content/types';

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-6">
      <h2 className="text-[13px] font-semibold tracking-[0.02em] text-ink">{title}</h2>
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

const rangeThumb =
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#d9d9de] [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(20,20,30,0.25)] [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#d9d9de] [&::-moz-range-thumb]:bg-white';

interface PriceFilterProps {
  min: number;
  max: number;
  bounds: PriceBounds;
  onChange: (min: number, max: number) => void;
}

function PriceFilter({ min, max, bounds, onChange }: PriceFilterProps) {
  const span = bounds.max - bounds.min;
  const minPct = ((min - bounds.min) / span) * 100;
  const maxPct = ((max - bounds.min) / span) * 100;

  return (
    <>
      <div className="relative h-4">
        <div className="absolute top-1/2 h-[3px] w-full -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-ink"
          style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
        />
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={5}
          value={min}
          onChange={(event) => onChange(Math.min(Number(event.target.value), max - 5), max)}
          aria-label="Minimum price"
          className={`pointer-events-none absolute inset-0 z-20 h-4 w-full appearance-none bg-transparent ${rangeThumb}`}
        />
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={5}
          value={max}
          onChange={(event) => onChange(min, Math.max(Number(event.target.value), min + 5))}
          aria-label="Maximum price"
          className={`pointer-events-none absolute inset-0 z-10 h-4 w-full appearance-none bg-transparent ${rangeThumb}`}
        />
      </div>

      <div className="mt-4 flex items-end gap-2.5">
        {[
          { label: 'Min', value: min, set: (value: number) => onChange(Math.min(value, max - 5), max) },
          { label: 'Max', value: max, set: (value: number) => onChange(min, Math.max(value, min + 5)) },
        ].map((input) => (
          <label key={input.label} className="flex-1">
            <input
              type="number"
              min={bounds.min}
              max={bounds.max}
              value={input.value}
              onChange={(event: ChangeEvent<HTMLInputElement>) => {
                const next = Number(event.target.value);
                if (Number.isNaN(next)) return;
                input.set(next);
              }}
              className="h-9 w-full rounded-[4px] border border-line bg-white px-2.5 text-center text-[12.5px] text-ink focus:border-ink focus:outline-none"
            />
            <span className="mt-1 block text-center text-[11px] text-muted">{input.label}</span>
          </label>
        ))}
      </div>
    </>
  );
}

export interface FilterPanelProps {
  filters: ShopFilters;
  resultCount: number;
  categories: FilterCategory[];
  sizes: string[];
  colors: FilterColor[];
  availability: FilterAvailability[];
  brands: FilterBrand[];
  priceBounds: PriceBounds;
  onToggle: (field: FilterListField, value: string) => void;
  onStockToggle: (id: string) => void;
  onPrice: (min: number, max: number) => void;
  onReset: () => void;
}

export default function FilterPanel({
  filters,
  resultCount,
  categories,
  sizes,
  colors,
  availability,
  brands,
  priceBounds,
  onToggle,
  onStockToggle,
  onPrice,
  onReset,
}: FilterPanelProps) {
  return (
    <div className="space-y-7 text-left">
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-muted-2">
          <span className="font-semibold text-ink">{resultCount}</span> results
        </p>
        <button
          type="button"
          onClick={onReset}
          className="text-[11.5px] font-medium text-muted-2 underline underline-offset-2 transition-colors hover:text-brand"
        >
          Clear all
        </button>
      </div>

      <section>
        <h2 className="text-[13px] font-semibold tracking-[0.02em] text-ink">Product Categories</h2>
        <ul className="mt-3.5 space-y-[9px]">
          {categories.map((category) => {
            const active = filters.categories.includes(category.id);

            return (
              <li key={category.id}>
                <button
                  type="button"
                  onClick={() => onToggle('categories', category.id)}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between gap-3 text-left text-[13.5px] transition-colors ${
                    active ? 'font-medium text-brand' : 'text-muted-2 hover:text-ink'
                  }`}
                >
                  <span>{category.label}</span>
                  <span className="text-[12px] text-muted">({category.count})</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <FilterSection title="Price">
        <PriceFilter min={filters.min} max={filters.max} bounds={priceBounds} onChange={onPrice} />
      </FilterSection>

      <FilterSection title="Size">
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => {
            const active = filters.sizes.includes(size);

            return (
              <button
                key={size}
                type="button"
                onClick={() => onToggle('sizes', size)}
                aria-pressed={active}
                className={`flex h-8 min-w-8 items-center justify-center rounded-full border px-2.5 text-[11.5px] transition-colors ${
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-line text-muted-2 hover:border-ink hover:text-ink'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Colors">
        <ul className="space-y-[9px]">
          {colors.map((color) => {
            const active = filters.colors.includes(color.name);

            return (
              <li key={color.name}>
                <button
                  type="button"
                  onClick={() => onToggle('colors', color.name)}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-2.5 text-left text-[13px] transition-colors ${
                    active ? 'font-medium text-brand' : 'text-muted-2 hover:text-ink'
                  }`}
                >
                  <span
                    style={{ backgroundColor: color.value }}
                    className={`h-[15px] w-[15px] shrink-0 rounded-full border border-black/10 transition-shadow ${
                      active ? 'ring-1 ring-ink ring-offset-2 ring-offset-white' : ''
                    }`}
                  />
                  <span className="flex-1">{color.name}</span>
                  <span className="text-[12px] text-muted">({color.count})</span>
                </button>
              </li>
            );
          })}
        </ul>
      </FilterSection>

      <FilterSection title="Availability">
        <ul className="space-y-2.5">
          {availability.map((option) => (
            <li key={option.id}>
              <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-muted-2 transition-colors hover:text-ink">
                <input
                  type="checkbox"
                  checked={filters.stock.includes(option.id)}
                  onChange={() => onStockToggle(option.id)}
                  className="h-[14px] w-[14px] cursor-pointer accent-ink"
                />
                <span className="flex-1">{option.label}</span>
                <span className="text-[12px] text-muted">({option.count})</span>
              </label>
            </li>
          ))}
        </ul>
      </FilterSection>

      <FilterSection title="Brands">
        <ul className="space-y-2.5">
          {brands.map((brand) => (
            <li key={brand.name}>
              <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-muted-2 transition-colors hover:text-ink">
                <input
                  type="checkbox"
                  checked={filters.brands.includes(brand.name)}
                  onChange={() => onToggle('brands', brand.name)}
                  className="h-[14px] w-[14px] cursor-pointer accent-ink"
                />
                <span className="flex-1">{brand.name}</span>
                <span className="text-[12px] text-muted">({brand.count})</span>
              </label>
            </li>
          ))}
        </ul>
      </FilterSection>
    </div>
  );
}
