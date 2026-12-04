import { PageLoader } from '@/components/common/PageLoader';
import { ErrorState } from '@/components/common/ErrorState';
import ShopView from '@/components/shop/ShopView';
import { useShopContent } from '@/hooks/useShopContent';

export default function ShopPage() {
  const { data, isPending, isError } = useShopContent();

  if (isPending) return <PageLoader />;
  if (isError || !data) return <ErrorState />;

  return <ShopView content={data} />;
}
