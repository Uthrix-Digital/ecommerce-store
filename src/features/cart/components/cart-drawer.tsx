'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, XIcon } from 'lucide-react';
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
import {
  DeleteButton,
  QuantityStepper,
} from '@/features/cart/components/cart-table';
import { Cart } from '@/features/cart/types';
import { formatCurrency, round2 } from '@/lib/utils';

// Header bag icon that opens the cart in a panel on the right, like the
// category drawer on the left. The full cart page stays one click away.
const CartDrawer = ({ cart }: { cart?: Cart }) => {
  const items = cart?.items ?? [];
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <Drawer direction='right'>
      <DrawerTrigger
        aria-label={`Cart (${count} items)`}
        className='relative inline-flex size-10 items-center justify-center text-brand-ink'
      >
        <ShoppingBag className='size-[26px]' strokeWidth={1.75} />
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
              Your cart
            </DrawerTitle>
            <DrawerDescription>
              {count === 0
                ? 'Your cart is empty'
                : `${count} ${count === 1 ? 'item' : 'items'}`}
            </DrawerDescription>
          </div>
          <DrawerClose className='inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-brand-line text-brand-ink transition-colors hover:bg-brand-blue/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
            <XIcon className='size-5' />
            <span className='sr-only'>Close cart</span>
          </DrawerClose>
        </DrawerHeader>

        {items.length === 0 ? (
          <div className='flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center'>
            <ShoppingBag
              className='size-12 text-brand-gray'
              strokeWidth={1.25}
            />
            <p className='text-brand-gray'>
              Find something fun for your little one.
            </p>
            <DrawerClose asChild>
              <Link
                href='/search'
                className='rounded-full bg-brand-yellow px-6 py-2.5 font-bold text-brand-ink'
              >
                Start shopping
              </Link>
            </DrawerClose>
          </div>
        ) : (
          <ul className='flex-1 overflow-y-auto border-t border-brand-line px-6'>
            {items.map((item) => (
              <li
                key={item.slug}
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
                    <div className='-mr-2 -mt-2 shrink-0'>
                      <DeleteButton item={item} icon='trash' />
                    </div>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <QuantityStepper item={item} />
                    <span className='font-price font-semibold text-brand-ink'>
                      {formatCurrency(round2(Number(item.price) * item.qty))}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {cart && items.length > 0 && (
          <DrawerFooter className='gap-4 border-t border-brand-line px-6 pb-6 pt-4'>
            <div className='flex justify-between font-semibold text-brand-ink'>
              <span>Subtotal</span>
              <span className='font-price'>
                {formatCurrency(cart.itemsPrice)}
              </span>
            </div>
            <p className='-mt-2 text-sm text-brand-gray'>
              Shipping and tax are added at checkout.
            </p>
            <DrawerClose asChild>
              <Link
                href='/cart'
                className='flex h-12 items-center justify-center rounded-lg bg-brand-yellow font-semibold text-brand-ink transition-opacity hover:opacity-90'
              >
                View cart
              </Link>
            </DrawerClose>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
};

export default CartDrawer;
