import { Outlet, useNavigate } from 'react-router-dom';
import Header from '@/components/header/Header';
import Footer from '@/components/footer/Footer';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import type { SearchPayload } from '@/components/header/SearchBar';

/** Shared chrome (header + footer) that wraps every routed page. */
export default function SiteLayout() {
  useScrollToTop();
  const navigate = useNavigate();
  const { data } = useSiteContent();

  const handleSearch = (payload: SearchPayload) => {
    const query = payload.query ? `?search=${encodeURIComponent(payload.query)}` : '';
    navigate(`/shop${query}`);
  };

  return (
    <div className="app">
      {data && (
        <Header
          nav={data.primaryNav}
          topbarLinks={data.topbarLinks}
          languages={data.languages}
          currencies={data.currencies}
          searchCategories={data.searchCategories}
          storePhone={data.storePhone}
          cart={data.cart}
          onSearch={handleSearch}
        />
      )}

      <main className="site-main">
        <Outlet />
      </main>

      {data && (
        <Footer
          stores={data.footerStores}
          categories={data.footerCategories}
          links={data.footerLinks}
          openingHours={data.openingHours}
          supportPhone={data.supportPhone}
          services={data.services}
        />
      )}
    </div>
  );
}
