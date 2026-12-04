import ProductCard from '@/features/products/components/product-card';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';

// Home page cards carry an Add to bag button (in-stock products only)
const ProductGrid = ({ products, bag }: { products: Product[]; bag?: Bag }) => {
  if (products.length === 0) {
    return (
      <p className='py-10 text-center text-brand-gray'>
        No toys here yet. Check back soon!
      </p>
    );
  }

  return (
    <div className='grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-[60px] lg:grid-cols-4'>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          bag={bag}
          withAddToBag
        />
      ))}
    </div>
  );
};

export default ProductGrid;
