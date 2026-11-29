import ProductList from '@/features/products/components/product-list';
import {
  getLatestProducts,
  getFeaturedProducts,
} from '@/features/products/queries';
import ProductCarousel from '@/features/products/components/product-carousel';
import ViewAllProductsButton from '@/components/shared/view-all-products-button';
import IconBoxes from '@/components/shared/icon-boxes';
import DealCountdown from '@/components/shared/deal-countdown';

const Homepage = async () => {
  const latestProducts = await getLatestProducts();
  const featuredProducts = await getFeaturedProducts();

  return (
    <>
      {featuredProducts.length > 0 && (
        <ProductCarousel data={featuredProducts} />
      )}
      <ProductList data={latestProducts} title='Newest Arrivals' limit={4} />
      <ViewAllProductsButton />
      <DealCountdown />
      <IconBoxes />
    </>
  );
};

export default Homepage;
