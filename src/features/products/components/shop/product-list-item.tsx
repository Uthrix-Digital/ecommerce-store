import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import { formatCurrency } from '@/lib/utils';
import { requiresOptions } from '@/features/products/options';

// Row used by the shop's list view
const ProductListItem = ({ product, bag }: { product: Product; bag?: Bag }) => {
  const inStock = product.stock > 0;

  return (
    <article className='group flex flex-col gap-5 rounded-2xl border border-brand-line bg-white p-3 transition hover:border-transparent hover:shadow-card sm:flex-row sm:items-center sm:gap-6 sm:p-4'>
      <Link
        href={`/product/${product.slug}`}
        className='relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-[220px]'
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes='(min-width: 640px) 220px, 90vw'
          className='object-cover transition-transform duration-300 group-hover:scale-105'
        />
        {!inStock && (
          <span className='absolute left-2 top-2 rounded-full bg-brand-rose px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-wide text-white'>
            Sold out
          </span>
        )}
      </Link>
      <div className='flex flex-col gap-4 px-1 pb-1 sm:px-0 sm:pb-0'>
        <div className='flex flex-col gap-2'>
          <Link href={`/product/${product.slug}`}>
            <h3 className='text-lg font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal'>
              {product.name}
            </h3>
          </Link>
          <p className='line-clamp-2 max-w-[560px] text-sm leading-relaxed text-brand-body'>
            {product.description}
          </p>
        </div>
        <p
          className={
            inStock
              ? 'text-lg font-bold text-brand-teal'
              : 'text-lg font-bold text-brand-gray'
          }
        >
          {formatCurrency(product.price)}
        </p>
        <div className='flex items-start gap-3'>
          {inStock && (
            <div className='w-[170px]'>
              <AddToBag
                bag={bag}
                optionsHref={
                  requiresOptions(product)
                    ? `/product/${product.slug}`
                    : undefined
                }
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
          <WatchlistButton
            productId={product.id}
            productName={product.name}
            className='size-10 shrink-0'
          />
        </div>
      </div>
    </article>
  );
};

export default ProductListItem;
