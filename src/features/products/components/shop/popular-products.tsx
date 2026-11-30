import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/features/products/types';
import Rating from '@/features/products/components/rating';
import { formatCurrency } from '@/lib/utils';

const PopularProducts = ({ products }: { products: Product[] }) => {
  return (
    <ul className='flex flex-col gap-8'>
      {products.map((p) => (
        <li key={p.id}>
          <Link
            href={`/product/${p.slug}`}
            className='group flex items-center gap-2'
          >
            <div className='relative size-[84px] shrink-0 overflow-hidden rounded-lg'>
              <Image
                src={p.images[0]}
                alt={p.name}
                fill
                sizes='84px'
                className='object-cover'
              />
            </div>
            <div className='flex flex-col gap-3'>
              <div className='flex flex-col gap-1.5'>
                <span className='line-clamp-2 text-lg font-bold leading-[1.2] text-foreground group-hover:text-brand-blue'>
                  {p.name}
                </span>
                <span className='font-price text-lg font-semibold leading-[1.2] text-foreground'>
                  {formatCurrency(p.price)}
                </span>
              </div>
              <Rating value={Number(p.rating)} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default PopularProducts;
