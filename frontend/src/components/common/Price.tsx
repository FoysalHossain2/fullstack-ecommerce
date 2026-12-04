import { formatMoney } from '@/lib/format';

export interface PriceProps {
  price: number;
  compareAt?: number;
  /** Classes for the outer element. */
  className?: string;
  /** Classes for the strike-through compare-at value. */
  compareClassName?: string;
}

/**
 * Renders a current price with an optional strike-through original price.
 * The outer/inner class hooks let each section keep its own typography.
 */
export function Price({
  price,
  compareAt,
  className,
  compareClassName = 'mr-2 font-normal text-muted line-through',
}: PriceProps) {
  return (
    <span className={className}>
      {compareAt !== undefined && <span className={compareClassName}>{formatMoney(compareAt)}</span>}
      <span>{formatMoney(price)}</span>
    </span>
  );
}
