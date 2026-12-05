import { useQueryClient } from '@tanstack/react-query';
import ErrorHero from './ErrorHero';

export interface ErrorStateProps {
  message?: string;
}

/** Shown when the content API fails — the same hero as the 404, plus a retry. */
export function ErrorState({
  message = 'We could not load this page right now. Please check your connection and try again.',
}: ErrorStateProps) {
  const queryClient = useQueryClient();

  return (
    <ErrorHero
      code="500"
      lead="Something Went Wrong."
      message={message}
      onRetry={() => {
        void queryClient.invalidateQueries();
      }}
    />
  );
}