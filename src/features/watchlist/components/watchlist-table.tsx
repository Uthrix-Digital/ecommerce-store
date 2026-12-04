'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, X } from 'lucide-react';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import { useWatchlist } from '@/features/watchlist/components/watchlist-provider';
import { cn, formatCurrency } from '@/lib/utils';

// The /watchlist list, laid out like the bag: each saved product with its
// price, stock and an Add to bag button. A removed row disappears at once.
const WatchlistTable = ({
  products,
  bag,
}: {
  products: Product[];
  bag?: Bag;
}) => {
  const watchlist = useWatchlist();
  const items = products.filter(
    (product) => watchlist?.isWatched(product.id) ?? true
  );

  if (items.length === 0) {
    return (
      <div className='flex flex-col items-center gap-4 rounded-[20px] border border-dashed border-brand-line py-16 text-center'>
        <Heart className='size-12 text-brand-gray' strokeWidth={1.25} />
        <p className='font-heading text-2xl font-bold'>
          Your watchlist is empty
        </p>
        <p className='text-brand-gray'>
          Tap the heart on any toy to save it here for later.
        </p>
        <Link
          href='/search'
          className='rounded-full bg-brand-yellow px-6 py-2.5 font-bold text-brand-ink'
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className='hidden grid-cols-[minmax(0,1fr)_140px_120px_200px_80px] items-center bg-[#ececec] px-4 py-4 text-lg font-medium text-brand-ink lg:grid'>
        <span>Product</span>
        <span>Price</span>
        <span>Stock</span>
        <span>Bag</span>
        <span className='text-center'>Remove</span>
      </div>
      <ul>
        {items.map((product) => {
          const inStock = product.stock > 0;
          return (
            <li
              key={product.id}
              className='grid grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-brand-line py-6 lg:grid-cols-[minmax(0,1fr)_140px_120px_200px_80px] lg:gap-x-0 lg:px-2 lg:py-8'
            >
              <Link
                href={`/product/${product.slug}`}
                className='group row-span-4 flex items-center gap-6 lg:row-span-1 lg:pr-6'
              >
                <div className='relative size-[88px] shrink-0 overflow-hidden rounded-[10px] border border-brand-line bg-white lg:size-[152px]'>
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    sizes='152px'
                    className='object-cover'
                  />
                </div>
                <span className='hidden text-lg leading-[1.3] text-brand-ink group-hover:text-brand-blue lg:block'>
                  {product.name}
                </span>
              </Link>
              {/* Mobile name */}
              <Link
                href={`/product/${product.slug}`}
                className='line-clamp-2 font-semibold leading-[1.3] text-brand-ink lg:hidden'
              >
                {product.name}
              </Link>
              {/* Remove: top right on phones, last column from lg */}
              <div className='col-start-3 row-start-1 flex justify-center lg:order-last lg:col-start-auto lg:row-start-auto'>
                <button
                  type='button'
                  onClick={() => watchlist?.toggle(product.id)}
                  aria-label={`Remove ${product.name} from watchlist`}
                  className='flex size-9 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-red/10 hover:text-brand-red'
                >
                  <X className='size-6' strokeWidth={1.5} />
                </button>
              </div>
              <p className='col-start-2 font-price text-lg font-semibold text-brand-ink lg:col-start-auto'>
                {formatCurrency(product.price)}
              </p>
              <p
                className={cn(
                  'col-start-2 text-sm font-semibold lg:col-start-auto lg:text-base',
                  inStock ? 'text-brand-green' : 'text-brand-red'
                )}
              >
                {inStock ? 'In stock' : 'Sold out'}
              </p>
              <div className='col-span-2 col-start-2 lg:col-span-1 lg:col-start-auto lg:pr-6'>
                {inStock && (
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
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default WatchlistTable;
