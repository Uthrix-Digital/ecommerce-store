import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/features/products/types';
import Rating from '@/features/products/components/rating';
import { formatCurrency } from '@/lib/utils';

const ProductCard = ({ product }: { product: Product }) => {
  const inStock = product.stock > 0;

  return (
    <div className='group flex w-full flex-col gap-6'>
      <Link
        href={`/product/${product.slug}`}
        className='relative block aspect-square overflow-hidden rounded-[20px] border border-brand-line bg-white'
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes='(min-width: 1024px) 295px, (min-width: 640px) 45vw, 90vw'
          className='object-cover transition-transform duration-300 group-hover:scale-105'
        />
        {!inStock && (
          <span className='absolute left-[11px] top-[13px] rounded-[17px] bg-brand-red px-3 py-0.5 font-price text-sm font-semibold leading-[1.5] text-white'>
            SOLD OUT
          </span>
        )}
      </Link>
      <div className='flex flex-col gap-3'>
        <div className='flex flex-col gap-1.5'>
          <Link href={`/product/${product.slug}`}>
            <h3 className='line-clamp-1 text-lg font-bold leading-[1.2] text-foreground transition-colors group-hover:text-brand-blue'>
              {product.name}
            </h3>
          </Link>
          <p
            className={
              inStock
                ? 'font-price text-lg font-semibold leading-[1.2] text-brand-green'
                : 'font-price text-lg font-semibold leading-[1.2] text-brand-gray'
            }
          >
            {formatCurrency(product.price)}
          </p>
        </div>
        <Rating value={Number(product.rating)} />
      </div>
    </div>
  );
};

export default ProductCard;
