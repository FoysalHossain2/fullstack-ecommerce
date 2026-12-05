import ErrorHero from '@/components/common/ErrorHero';

/** Catch-all route for unknown URLs. */
export default function NotFoundPage() {
  return (
    <ErrorHero
      code="404"
      lead="Something is Missing."
      message="The page you are looking for cannot be found. Take a break before trying again."
    />
  );
}