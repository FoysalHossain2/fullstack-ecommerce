import { StarIcon } from '@/components/icons';

export interface RatingStarsProps {
  rating: number;
  size?: number;
  className?: string;
}

/** Five-star rating display; unearned stars are muted. */
export function RatingStars({ rating, size = 12, className = '' }: RatingStarsProps) {
  const rounded = Math.round(rating);

  return (
    <span
      className={`flex items-center gap-0.5 text-ink ${className}`.trim()}
      aria-label={`Rated ${rating} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <StarIcon key={index} size={size} className={index < rounded ? '' : 'text-line'} />
      ))}
    </span>
  );
}
