import ProductCard from '@/features/products/components/product-card';
import { Product } from '@/features/products/types';

const ProductGrid = ({ products }: { products: Product[] }) => {
  if (products.length === 0) {
    return (
      <p className='py-10 text-center text-brand-gray'>
        No toys here yet. Check back soon!
      </p>
    );
  }

  return (
    <div className='grid grid-cols-1 gap-x-5 gap-y-[60px] sm:grid-cols-2 lg:grid-cols-4'>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
