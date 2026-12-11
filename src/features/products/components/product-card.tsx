import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import { cn, formatCurrency } from '@/lib/utils';
import { requiresOptions } from '@/features/products/options';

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
  const href = `/product/${product.slug}`;

  return (
    // Phones show cards two per row, so they are tighter below sm
    <div className='group flex w-full flex-col gap-3 rounded-2xl border border-brand-line bg-white p-2.5 transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card sm:gap-4 sm:p-3.5'>
      <div className='relative'>
        <Link
          href={href}
          className='relative block aspect-square overflow-hidden rounded-xl bg-muted'
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes='(min-width: 1024px) 280px, 45vw'
            className='object-cover transition-transform duration-500 group-hover:scale-105'
          />
        </Link>
        <div className='pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5'>
          {!inStock ? (
            <span className='rounded-full bg-brand-rose px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-wide text-white'>
              Sold out
            </span>
          ) : (
            product.isFeatured && (
              <span className='rounded-full bg-brand-orange px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-wide text-white'>
                Top pick
              </span>
            )
          )}
        </div>
        <WatchlistButton
          productId={product.id}
          productName={product.name}
          className='absolute right-2 top-2'
        />
      </div>
      <div className='flex flex-1 flex-col gap-3 px-0.5 pb-0.5'>
        <div className='flex flex-col gap-1'>
          <Link href={href}>
            <h3 className='line-clamp-1 text-[15px] font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal sm:text-base'>
              {product.name}
            </h3>
          </Link>
          <p
            className={cn(
              'text-[15px] font-bold leading-snug sm:text-base',
              inStock ? 'text-brand-teal' : 'text-brand-gray'
            )}
          >
            {formatCurrency(product.price)}
          </p>
        </div>
        {withAddToBag && inStock && (
          <div className='mt-auto'>
            <AddToBag
              bag={bag}
              optionsHref={requiresOptions(product) ? href : undefined}
              item={{
                productId: product.id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                qty: 1,
                image: product.images[0],
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
