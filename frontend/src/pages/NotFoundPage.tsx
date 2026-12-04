import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="text-[64px] leading-none font-medium text-ink">404</p>
      <p className="mt-2 text-[14px] text-muted-2">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-ink px-6 py-3 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-ink-soft"
      >
        Back to home
      </Link>
    </section>
  );
}
