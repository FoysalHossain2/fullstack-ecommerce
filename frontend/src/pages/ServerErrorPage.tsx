import ErrorHero from '@/components/common/ErrorHero';

/** Router-level fallback: rendered when a route throws while rendering. */
export default function ServerErrorPage() {
  return (
    <ErrorHero
      code="500"
      lead="Something Went Wrong."
      message="This page hit an unexpected error. Reloading usually clears it."
      onRetry={() => window.location.reload()}
    />
  );
}