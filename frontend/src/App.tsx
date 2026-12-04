import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { router } from '@/app/router';

/**
 * Application entry. Kept intentionally thin: data providers live in
 * `app/providers`, routing in `app/router`, and pages/sections in their own
 * feature folders.
 */
export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
