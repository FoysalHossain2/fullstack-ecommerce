export interface ErrorStateProps {
  message?: string;
}

/** Neutral error fallback shown when the content API fails. */
export function ErrorState({ message = 'We could not load this page. Please try again.' }: ErrorStateProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 px-6 text-center">
      <p className="text-[15px] font-medium text-ink">Something went wrong</p>
      <p className="max-w-sm text-[13px] text-muted-2">{message}</p>
    </div>
  );
}
