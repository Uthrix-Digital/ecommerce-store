import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import Rating from '@/features/products/components/rating';
import { cn, formatCurrency } from '@/lib/utils';
import { requiresOptions } from '@/features/products/options';

// Compact listing card. At rest: photo, heart, name, price and stars (only
// once the product has reviews). Pass `withAddToBag` (and the visitor's bag)
// for the Add to bag button:
// - with a mouse it stays hidden and slides out under the card on hover or
//   keyboard focus, over a tinted panel, so the card itself stays short and
//   the grid fits more products;
// - on touch screens (no hover) it sits in the card, always in reach.
// Products that need a size or colour get "Select options" (product page).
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
  const rating = Number(product.rating);
  const hasAction = withAddToBag && inStock;

  return (
    <div className='group relative isolate flex w-full flex-col hover:z-20 has-[:focus-visible]:z-20'>
      {/* The card's surface. With a mouse it grows down on hover to hold the
          Add to bag panel, over the row below, without moving the grid. */}
      <div
        aria-hidden='true'
        className={cn(
          'absolute inset-0 -z-10 rounded-2xl border border-brand-line bg-white transition-all duration-300 group-hover:border-brand-teal/25 group-hover:shadow-[0_18px_40px_-14px_rgba(17,55,66,0.28)]',
          hasAction &&
            'can-hover:group-hover:-bottom-12 can-hover:group-has-[:focus-visible]:-bottom-12 can-hover:group-has-[:focus-visible]:border-brand-teal/25 can-hover:group-has-[:focus-visible]:shadow-[0_18px_40px_-14px_rgba(17,55,66,0.28)]'
        )}
      />

      <div className='relative p-1.5 sm:p-2'>
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden='true'
          className='relative block aspect-square overflow-hidden rounded-xl bg-muted'
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes='(min-width: 1280px) 230px, (min-width: 640px) 30vw, 45vw'
            className='object-cover transition-transform duration-500 motion-safe:group-hover:scale-105'
          />
        </Link>
        {(!inStock || product.isFeatured) && (
          <span
            className={cn(
              'pointer-events-none absolute left-3 top-3 rounded-full px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide text-white sm:left-4 sm:top-4 sm:text-[11px]',
              inStock ? 'bg-brand-orange' : 'bg-brand-rose'
            )}
          >
            {inStock ? 'Top pick' : 'Sold out'}
          </span>
        )}
        <WatchlistButton
          productId={product.id}
          productName={product.name}
          className='absolute right-3 top-3 size-8 shadow-soft sm:right-4 sm:top-4'
        />
      </div>

      {/* Tinted with the Add to bag panel while it is open */}
      <div
        className={cn(
          'flex flex-1 flex-col gap-1 px-2.5 pb-2.5 pt-1 transition-colors duration-300 sm:px-3 sm:pb-3',
          hasAction &&
            'can-hover:group-hover:bg-brand-teal-soft/70 can-hover:group-has-[:focus-visible]:bg-brand-teal-soft/70'
        )}
      >
        <Link
          href={href}
          className='rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
        >
          <h3 className='line-clamp-1 text-sm font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal sm:text-[15px]'>
            {product.name}
          </h3>
        </Link>
        <p
          className={cn(
            'text-sm font-bold leading-snug sm:text-[15px]',
            inStock ? 'text-brand-teal' : 'text-brand-gray'
          )}
        >
          {formatCurrency(product.price)}
        </p>
        {product.numReviews > 0 && rating > 0 && (
          <Rating
            value={rating}
            size={13}
            caption={`(${product.numReviews})`}
          />
        )}

        {hasAction && (
          <div
            className={cn(
              // Touch: in the card, under the details
              'mt-auto pt-1.5',
              // Mouse: hidden; slides out below the card on hover or focus
              'can-hover:invisible can-hover:absolute can-hover:inset-x-0 can-hover:top-full can-hover:mt-0 can-hover:h-12 can-hover:-translate-y-1 can-hover:rounded-b-2xl can-hover:bg-brand-teal-soft/70 can-hover:px-3 can-hover:pt-0 can-hover:opacity-0 can-hover:transition-all can-hover:duration-300',
              'can-hover:group-hover:visible can-hover:group-hover:translate-y-0 can-hover:group-hover:opacity-100',
              'can-hover:group-has-[:focus-visible]:visible can-hover:group-has-[:focus-visible]:translate-y-0 can-hover:group-has-[:focus-visible]:opacity-100'
            )}
          >
            <AddToBag
              bag={bag}
              size='sm'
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
