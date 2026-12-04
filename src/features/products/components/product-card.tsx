import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import { cn, formatCurrency } from '@/lib/utils';

// Ratings only show on the product page, not on cards.
// Pass `withAddToBag` (and the visitor's bag) to show the Add to bag button.
const ProductCard = ({
  product,
  withAddToBag = false,
  bag,
}: {
  product: Product;
  withAddToBag?: boolean;
  bag?: Bag;
}) => {
  const inStock = product.stock > 0;

  return (
    // Phones show cards two per row, so they are tighter below sm
    <div className='group flex w-full flex-col gap-3 sm:gap-6'>
      <div className='relative'>
        <Link
          href={`/product/${product.slug}`}
          className='relative block aspect-square overflow-hidden rounded-[14px] border border-brand-line bg-white sm:rounded-[20px]'
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes='(min-width: 1024px) 295px, 45vw'
            className='object-cover transition-transform duration-300 group-hover:scale-105'
          />
          {!inStock && (
            <span className='absolute left-[11px] top-[13px] rounded-[17px] bg-brand-red px-3 py-0.5 font-price text-sm font-semibold leading-[1.5] text-white'>
              SOLD OUT
            </span>
          )}
        </Link>
        <WatchlistButton
          productId={product.id}
          productName={product.name}
          className='absolute right-2 top-2 sm:right-3 sm:top-3'
        />
      </div>
      <div className='flex flex-col gap-3'>
        <div className='flex flex-col gap-1.5'>
          <Link href={`/product/${product.slug}`}>
            <h3 className='line-clamp-1 text-[15px] font-bold leading-[1.2] text-foreground transition-colors group-hover:text-brand-blue sm:text-lg'>
              {product.name}
            </h3>
          </Link>
          <p
            className={cn(
              'font-price text-base font-semibold leading-[1.2] sm:text-lg',
              inStock ? 'text-brand-green' : 'text-brand-gray'
            )}
          >
            {formatCurrency(product.price)}
          </p>
        </div>
        {withAddToBag && inStock && (
          <AddToBag
            bag={bag}
            item={{
              productId: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              qty: 1,
              image: product.images[0],
            }}
          />
        )}
      </div>
    </div>
  );
};

export default ProductCard;
