import FeaturedBannerCard from '@/features/banners/components/featured-banner-card';
import { FeaturedBannerView } from '@/features/banners/types';

// Shown until an admin makes a featured banner live (/admin/banners/featured)
const DEFAULT_BANNERS: FeaturedBannerView[] = [
  {
    id: 'default-joy',
    title: 'Discover the Joy of Play',
    description: null,
    image: '/images/home/banner-joy.jpg',
    layout: 'CLOUD',
    buttonLabel: null,
    link: '/search',
  },
  {
    id: 'default-eco',
    title: 'Eco - Friendly Toys',
    description:
      'Natural, sustainable toys that are gentle on little hands and on the planet',
    image: '/images/home/banner-eco.jpg',
    layout: 'TEXT_RIGHT',
    buttonLabel: 'Shop now',
    link: '/search',
  },
];

const PromoBanners = ({ banners }: { banners: FeaturedBannerView[] }) => {
  const shown = banners.length > 0 ? banners : DEFAULT_BANNERS;

  return (
    <section className='wrapper grid grid-cols-1 gap-5 !pb-0 !pt-14 md:!pt-20 lg:grid-cols-2'>
      {shown.map((banner) => (
        <FeaturedBannerCard key={banner.id} banner={banner} />
      ))}
    </section>
  );
};

export default PromoBanners;
