import type { ProductVariant } from '@/api/content/types';

export interface VariantSwatchesProps {
  productName: string;
  variants: ProductVariant[];
  activeIndex: number;
  onSelect: (index: number) => void;
  sizeClassName?: string;
}

/** Round colour dots that switch the active product variant. */
export function VariantSwatches({
  productName,
  variants,
  activeIndex,
  onSelect,
  sizeClassName = 'h-[15px] w-[15px]',
}: VariantSwatchesProps) {
  return (
    <div className="flex items-center gap-2">
      {variants.map((variant, index) => {
        const active = activeIndex === index;

        return (
          <button
            key={variant.name}
            type="button"
            onClick={() => onSelect(index)}
            title={variant.name}
            aria-label={`Show ${productName} in ${variant.name}`}
            aria-pressed={active}
            style={{ backgroundColor: variant.value }}
            className={`${sizeClassName} rounded-full border border-black/10 transition-shadow duration-200 ${
              active
                ? 'ring-1 ring-ink ring-offset-2 ring-offset-white'
                : 'ring-1 ring-transparent hover:ring-black/20 hover:ring-offset-2 hover:ring-offset-white'
            }`}
          />
        );
      })}
    </div>
  );
}
