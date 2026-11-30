import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/features/products/types';
import { Cart } from '@/features/cart/types';
import Rating from '@/features/products/components/rating';
import AddToCart from '@/features/cart/components/add-to-cart';
import { formatCurrency } from '@/lib/utils';

// Row used by the shop's list view
const ProductListItem = ({
  product,
  cart,
}: {
  product: Product;
  cart?: Cart;
}) => {
  const inStock = product.stock > 0;

  return (
    <article className='group flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6'>
      <Link
        href={`/product/${product.slug}`}
        className='relative aspect-square w-full shrink-0 overflow-hidden rounded-[20px] border border-brand-line bg-white sm:w-[262px]'
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes='(min-width: 640px) 262px, 90vw'
          className='object-cover transition-transform duration-300 group-hover:scale-105'
        />
        {!inStock && (
          <span className='absolute left-[11px] top-[13px] rounded-[17px] bg-brand-red px-3 py-0.5 font-price text-sm font-semibold leading-[1.5] text-white'>
            SOLD OUT
          </span>
        )}
      </Link>
      <div className='flex flex-col gap-4'>
        <div className='flex flex-col gap-2'>
          <Link href={`/product/${product.slug}`}>
            <h3 className='text-lg font-bold leading-[1.2] text-foreground group-hover:text-brand-blue'>
              {product.name}
            </h3>
          </Link>
          <p className='line-clamp-2 max-w-[560px] text-sm leading-[1.4] text-brand-ink2'>
            {product.description}
          </p>
        </div>
        <div className='flex flex-col gap-3'>
          <p
            className={
              inStock
                ? 'font-price text-lg font-semibold leading-[1.2] text-brand-green'
                : 'font-price text-lg font-semibold leading-[1.2] text-brand-gray'
            }
          >
            {formatCurrency(product.price)}
          </p>
          <Rating value={Number(product.rating)} />
        </div>
        {inStock && (
          <div className='w-[160px]'>
            <AddToCart
              cart={cart}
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
    </article>
  );
};

export default ProductListItem;
