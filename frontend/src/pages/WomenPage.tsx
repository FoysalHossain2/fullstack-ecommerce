import { useMemo } from 'react';
import { PageLoader } from '@/components/common/PageLoader';
import { ErrorState } from '@/components/common/ErrorState';
import ShopView from '@/components/shop/ShopView';
import { useShopContent } from '@/hooks/useShopContent';
import { audienceBanners } from '@/api/content/shop';
import { scopeShopToAudience } from '@/lib/shopAudience';

/** Women's catalogue: only pieces cut for women (plus unisex). */
export default function WomenPage() {
  const { data, isPending, isError } = useShopContent();

  const content = useMemo(
    () => (data ? scopeShopToAudience(data, 'women', audienceBanners.women) : null),
    [data],
  );

  if (isPending) return <PageLoader />;
  if (isError || !content) return <ErrorState />;

  return <ShopView content={content} />;
}
