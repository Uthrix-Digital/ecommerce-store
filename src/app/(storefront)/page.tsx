import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import {
  getAllProducts,
  getFeaturedProducts,
} from '@/features/products/queries';
import { getStoreCategories } from '@/features/categories/queries';
import { Product } from '@/features/products/types';
import { HOME_NEW_ARRIVALS_LIMIT } from '@/features/products/constants';
import { getHeaderBag } from '@/components/layout/header-bag';
import { convertToPlainObject } from '@/lib/utils';
import Hero from '@/features/home/components/hero';
import HeroCarousel from '@/features/banners/components/hero-carousel';
import {
  getActiveFeaturedBanners,
  getActiveGalleryPhotos,
  getActiveHeroSlides,
  getActiveSideBanners,
} from '@/features/banners/queries';
import HeroSideBanners from '@/features/banners/components/hero-side-banners';
import CategoryCollection from '@/features/home/components/category-collection';
import TopPicks from '@/features/home/components/top-picks';
import PromoBanners from '@/features/home/components/promo-banners';
import SectionHeading from '@/features/home/components/section-heading';
import ProductGrid from '@/features/home/components/product-grid';
import Testimonials from '@/features/home/components/testimonials';
import { getFeaturedReviews } from '@/features/reviews/queries';
import PhotoGallery from '@/features/home/components/photo-gallery';
import FeatureBoxes from '@/features/home/components/feature-boxes';
import Newsletter from '@/features/home/components/newsletter';
import OfferBanner from '@/features/home/components/offer-banner';
import LatestArticles from '@/features/blog/components/latest-articles';
import { getLatestPosts } from '@/features/blog/queries';

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name}: ${siteConfig.tagline}` },
  alternates: { canonical: '/' },
};

const Homepage = async () => {
  const [
    slides,
    sideBanners,
    promoBanners,
    galleryPhotos,
    categories,
    featured,
    newest,
    topRated,
    reviews,
    posts,
    bag,
  ] = await Promise.all([
    getActiveHeroSlides(),
    getActiveSideBanners(),
    getActiveFeaturedBanners(),
    getActiveGalleryPhotos(),
    getStoreCategories(),
    getFeaturedProducts(),
    getAllProducts({
      query: 'all',
      page: 1,
      limit: HOME_NEW_ARRIVALS_LIMIT,
      sort: 'newest',
    }),
    getAllProducts({ query: 'all', page: 1, limit: 24, sort: 'rating' }),
    getFeaturedReviews(),
    getLatestPosts(),
    // Shared with the header (cached per request)
    getHeaderBag(),
  ]);

  const newArrivals = convertToPlainObject(newest.data) as Product[];
  const ratedProducts = convertToPlainObject(topRated.data) as Product[];
  // "Customer Loves": the most-reviewed of the top-rated products
  const popular = structuredClone(ratedProducts)
    .sort((a, b) => b.numReviews - a.numReviews)
    .slice(0, 5);

  return (
    <>
      <HeroSideBanners left={sideBanners.left} right={sideBanners.right}>
        {slides.length > 0 ? <HeroCarousel slides={slides} /> : <Hero />}
        <FeatureBoxes />
      </HeroSideBanners>
      <CategoryCollection categories={categories} />
      <TopPicks
        bag={bag}
        tabs={[
          { label: 'Featured', products: featured as Product[] },
          { label: 'Best rated', products: ratedProducts.slice(0, 10) },
          { label: 'New arrivals', products: newArrivals },
        ]}
      />
      <PromoBanners banners={promoBanners} />
      <section className='wrapper flex flex-col gap-8 !pb-0 !pt-16 md:gap-10 md:!pt-24'>
        <SectionHeading
          align='left'
          title='Customer loves'
          subtitle='Popular products'
          action={{ label: 'View all', href: '/search?sort=rating' }}
        />
        <ProductGrid products={popular} bag={bag} />
      </section>
      <OfferBanner />
      <Testimonials reviews={reviews} />
      <PhotoGallery photos={galleryPhotos} />
      <LatestArticles posts={posts} />
      <Newsletter />
    </>
  );
};

export default Homepage;
