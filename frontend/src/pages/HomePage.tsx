import HeroSlider from '@/components/home/hero/HeroSlider';
import CategoryStrip from '@/components/home/category/CategoryStrip';
import CategoryShowcase from '@/components/home/category/CategoryShowcase';
import CollectionSpotlight from '@/components/home/collection/CollectionSpotlight';
import Lookbook from '@/components/home/lookbook/Lookbook';
import TrendingProducts from '@/components/home/collection/TrendingProducts';
import { PageLoader } from '@/components/common/PageLoader';
import { ErrorState } from '@/components/common/ErrorState';
import { useSiteContent } from '@/hooks/useSiteContent';

export default function HomePage() {
  const { data, isPending, isError } = useSiteContent();

  if (isPending) return <PageLoader />;
  if (isError || !data) return <ErrorState />;

  return (
    <div id="home">
      <HeroSlider slides={data.heroSlides} />
      <CategoryStrip categories={data.categoryCircles} />
      <CategoryShowcase cards={data.categoryCards} />
      <CollectionSpotlight items={data.spotlightItems} />
      <Lookbook content={data.lookbook} />
      <TrendingProducts products={data.trendingProducts} />
    </div>
  );
}
