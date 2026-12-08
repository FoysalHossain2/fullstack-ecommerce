import { createBrowserRouter } from 'react-router-dom';
import SiteLayout from '@/layouts/SiteLayout';
import HomePage from '@/pages/HomePage';
import ShopPage from '@/pages/ShopPage';
import WomenPage from '@/pages/WomenPage';
import MenPage from '@/pages/MenPage';
import ProductDetailsPage from '@/pages/ProductDetailsPage';
import CheckoutPage from '@/pages/CheckoutPage';
import WishlistPage from '@/pages/WishlistPage';
import NotFoundPage from '@/pages/NotFoundPage';
import ServerErrorPage from '@/pages/ServerErrorPage';

/** Route table — one layout instance, pages rendered through its <Outlet />. */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <SiteLayout />,
    errorElement: <ServerErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'women', element: <WomenPage /> },
      { path: 'men', element: <MenPage /> },
      { path: 'product/:id', element: <ProductDetailsPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
