'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Trash2, XIcon } from 'lucide-react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import AddToBag from '@/features/bag/components/add-to-bag';
import { Bag } from '@/features/bag/types';
import { useWatchlist } from '@/features/watchlist/components/watchlist-provider';
import { cn, formatCurrency } from '@/lib/utils';

const footerButtonClass =
  'flex h-12 items-center justify-center rounded-lg bg-brand-yellow font-semibold text-brand-ink transition-opacity hover:opacity-90';

// Header heart: opens the saved products in a panel on the right, like the
// bag drawer, with the full /watchlist page one click away.
const WatchlistDrawer = ({ bag }: { bag?: Bag }) => {
  const pathname = usePathname();
  const watchlist = useWatchlist();
  if (!watchlist) return null;

  const { count, items, signedIn } = watchlist;

  return (
    <Drawer direction='right'>
      <DrawerTrigger
        aria-label={`Watchlist (${count} ${count === 1 ? 'item' : 'items'})`}
        className='relative inline-flex size-10 items-center justify-center text-brand-ink transition-colors hover:text-brand-blue'
      >
        <Heart className='size-[26px]' strokeWidth={1.75} />
        {count > 0 && (
          <span className='absolute right-0.5 top-1 flex size-[15px] items-center justify-center rounded-full bg-[#E3B110] font-price text-[10px] font-medium leading-none text-black'>
            {count > 9 ? '9+' : count}
          </span>
        )}
      </DrawerTrigger>
      <DrawerContent className='left-auto right-0 mt-0 h-full w-full max-w-sm rounded-none rounded-l-[10px] outline-none'>
        <DrawerHeader className='flex items-start justify-between gap-4 px-6 pb-4 pt-4 text-left'>
          <div className='grid gap-1.5'>
            <DrawerTitle className='font-heading text-2xl'>
              Your watchlist
            </DrawerTitle>
            <DrawerDescription>
              {!signedIn
                ? 'Sign in to save toys for later'
                : count === 0
                  ? 'Your watchlist is empty'
                  : `${count} ${count === 1 ? 'item' : 'items'}`}
            </DrawerDescription>
          </div>
          <DrawerClose className='inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-brand-line text-brand-ink transition-colors hover:bg-brand-blue/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
            <XIcon className='size-5' />
            <span className='sr-only'>Close watchlist</span>
          </DrawerClose>
        </DrawerHeader>

        {items.length === 0 ? (
          <div className='flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center'>
            <Heart className='size-12 text-brand-gray' strokeWidth={1.25} />
            <p className='text-brand-gray'>
              Tap the heart on any toy to save it here for later.
            </p>
            {!signedIn ? (
              <DrawerClose asChild>
                <Link
                  href={`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`}
                  className='rounded-full bg-brand-yellow px-6 py-2.5 font-bold text-brand-ink'
                >
                  Sign in
                </Link>
              </DrawerClose>
            ) : (
              <DrawerClose asChild>
                <Link
                  href='/search'
                  className='rounded-full bg-brand-yellow px-6 py-2.5 font-bold text-brand-ink'
                >
                  Start shopping
                </Link>
              </DrawerClose>
            )}
          </div>
        ) : (
          <ul className='flex-1 overflow-y-auto border-t border-brand-line px-6'>
            {items.map((item) => {
              const inStock = item.stock > 0;
              return (
                <li
                  key={item.id}
                  className='flex gap-4 border-b border-brand-line py-4'
                >
                  <DrawerClose asChild>
                    <Link
                      href={`/product/${item.slug}`}
                      className='relative size-20 shrink-0 overflow-hidden rounded-[10px] border border-brand-line bg-white'
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes='80px'
                        className='object-cover'
                      />
                    </Link>
                  </DrawerClose>
                  <div className='flex min-w-0 flex-1 flex-col gap-2'>
                    <div className='flex items-start justify-between gap-2'>
                      <DrawerClose asChild>
                        <Link
                          href={`/product/${item.slug}`}
                          className='line-clamp-2 font-semibold leading-tight text-brand-ink hover:text-brand-blue'
                        >
                          {item.name}
                        </Link>
                      </DrawerClose>
                      <button
                        type='button'
                        onClick={() => watchlist.toggle(item.id)}
                        aria-label={`Remove ${item.name} from watchlist`}
                        className='-mr-2 -mt-2 flex size-9 shrink-0 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-red/10 hover:text-brand-red'
                      >
                        <Trash2 className='size-5' strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className='flex items-center justify-between gap-2'>
                      <span
                        className={cn(
                          'font-price font-semibold',
                          inStock ? 'text-brand-ink' : 'text-brand-gray'
                        )}
                      >
                        {formatCurrency(item.price)}
                      </span>
                      {!inStock && (
                        <span className='text-sm font-semibold text-brand-red'>
                          Sold out
                        </span>
                      )}
                    </div>
                    {inStock && (
                      <AddToBag
                        bag={bag}
                        item={{
                          productId: item.id,
                          name: item.name,
                          slug: item.slug,
                          price: item.price,
                          qty: 1,
                          image: item.image,
                        }}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {signedIn && (
          <DrawerFooter className='border-t border-brand-line px-6 pb-6 pt-4'>
            <DrawerClose asChild>
              <Link href='/watchlist' className={footerButtonClass}>
                View watchlist
              </Link>
            </DrawerClose>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
};

export default WatchlistDrawer;
