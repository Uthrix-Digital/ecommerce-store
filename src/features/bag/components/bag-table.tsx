'use client';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { addItemToBag, removeItemFromBag } from '@/features/bag/actions';
import { Loader, Minus, Plus, Trash2, X } from 'lucide-react';
import { Bag, BagItem } from '@/features/bag/types';
import Link from 'next/link';
import Image from 'next/image';
import { formatCurrency, round2 } from '@/lib/utils';
import MobileActionBar from '@/components/mobile/mobile-action-bar';
import { trackPixel } from '@/features/analytics/pixel';

// NOTE: Each button keeps its own transition so loaders show independently
// for each item in the bag
function AddButton({ item }: { item: BagItem }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <button
      disabled={isPending}
      type='button'
      aria-label={`Add one ${item.name}`}
      className='flex w-9 items-center justify-center hover:bg-brand-blue/10 disabled:opacity-60'
      onClick={() =>
        startTransition(async () => {
          const res = await addItemToBag(item);

          if (!res.success) {
            toast({
              variant: 'destructive',
              description: res.message,
            });
          }
        })
      }
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <Plus className='size-4' />
      )}
    </button>
  );
}

function RemoveButton({ item }: { item: BagItem }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <button
      disabled={isPending}
      type='button'
      aria-label={`Remove one ${item.name}`}
      className='flex w-9 items-center justify-center hover:bg-brand-blue/10 disabled:opacity-60'
      onClick={() =>
        startTransition(async () => {
          const res = await removeItemFromBag(item.productId);

          if (!res.success) {
            toast({
              variant: 'destructive',
              description: res.message,
            });
          }
        })
      }
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <Minus className='size-4' />
      )}
    </button>
  );
}

// Removes the whole line by calling the existing remove action once per unit.
// The bag drawer shows a trash icon so it isn't confused with its close X.
export function DeleteButton({
  item,
  icon = 'x',
}: {
  item: BagItem;
  icon?: 'x' | 'trash';
}) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <button
      disabled={isPending}
      type='button'
      aria-label={`Remove ${item.name} from bag`}
      className='flex size-9 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-red/10 hover:text-brand-red disabled:opacity-60'
      onClick={() =>
        startTransition(async () => {
          for (let i = 0; i < item.qty; i++) {
            const res = await removeItemFromBag(item.productId);
            if (!res.success) {
              toast({ variant: 'destructive', description: res.message });
              return;
            }
          }
          toast({ description: `${item.name} removed from bag` });
        })
      }
    >
      {isPending ? (
        <Loader className='size-5 animate-spin' />
      ) : icon === 'trash' ? (
        <Trash2 className='size-5' strokeWidth={1.5} />
      ) : (
        <X className='size-6' strokeWidth={1.5} />
      )}
    </button>
  );
}

export const QuantityStepper = ({ item }: { item: BagItem }) => (
  <div className='flex h-[38px] w-fit items-stretch overflow-hidden rounded-lg border-2 border-brand-blue text-brand-blue'>
    <RemoveButton item={item} />
    <span className='flex min-w-[46px] items-center justify-center border-x-2 border-brand-blue text-sm font-semibold text-brand-ink'>
      {item.qty}
    </span>
    <AddButton item={item} />
  </div>
);

const BagTable = ({ bag }: { bag?: Bag }) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!bag || bag.items.length === 0) {
    return (
      <div className='flex flex-col items-center gap-4 rounded-[20px] border border-dashed border-brand-line py-16 text-center'>
        <p className='font-heading text-2xl font-bold'>Your bag is empty</p>
        <p className='text-brand-gray'>
          Find something fun for your little one.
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

  const itemCount = bag.items.reduce((a, c) => a + c.qty, 0);
  const checkout = () => {
    trackPixel('InitiateCheckout', {
      content_ids: bag.items.map((x) => x.productId),
      content_type: 'product',
      contents: bag.items.map((x) => ({ id: x.productId, quantity: x.qty })),
      num_items: itemCount,
      value: Number(bag.totalPrice),
    });
    startTransition(() => router.push('/shipping-address'));
  };

  return (
    <div className='flex flex-col gap-10'>
      {/* Items */}
      <div>
        <div className='hidden grid-cols-[minmax(0,1fr)_120px_160px_120px_80px] items-center bg-[#ececec] px-4 py-4 text-lg font-medium text-brand-ink lg:grid'>
          <span>Product</span>
          <span>Price</span>
          <span>Quantity</span>
          <span>Subtotal</span>
          <span className='text-center'>Action</span>
        </div>
        <ul>
          {bag.items.map((item) => (
            <li
              key={item.slug}
              className='grid grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-b border-brand-line py-6 lg:grid-cols-[minmax(0,1fr)_120px_160px_120px_80px] lg:gap-x-0 lg:px-2 lg:py-8'
            >
              <Link
                href={`/product/${item.slug}`}
                className='group row-span-3 flex items-center gap-6 lg:row-span-1 lg:pr-6'
              >
                <div className='relative size-[88px] shrink-0 overflow-hidden rounded-[10px] border border-brand-line bg-white lg:size-[152px]'>
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes='152px'
                    className='object-cover'
                  />
                </div>
                <span className='hidden text-lg leading-[1.3] text-brand-ink group-hover:text-brand-blue lg:block'>
                  {item.name}
                </span>
              </Link>
              {/* Mobile name */}
              <Link
                href={`/product/${item.slug}`}
                className='font-semibold leading-tight text-brand-ink lg:hidden'
              >
                {item.name}
              </Link>
              <span className='font-price text-brand-ink lg:col-auto'>
                <span className='text-sm text-brand-gray lg:hidden'>
                  Price:{' '}
                </span>
                {formatCurrency(item.price)}
              </span>
              <div className='col-start-2 lg:col-auto'>
                <QuantityStepper item={item} />
              </div>
              <span className='col-start-2 font-price font-semibold text-brand-ink lg:col-auto lg:font-normal'>
                <span className='text-sm font-normal text-brand-gray lg:hidden'>
                  Subtotal:{' '}
                </span>
                {formatCurrency(round2(Number(item.price) * item.qty))}
              </span>
              <div className='col-start-3 row-start-1 flex justify-center lg:col-auto lg:row-auto'>
                <DeleteButton item={item} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className='flex justify-end'>
        <Link
          href='/search'
          className='flex h-10 items-center rounded-lg bg-[#ececec] px-12 text-sm font-semibold text-brand-ink transition-colors hover:bg-[#e0e0e0]'
        >
          Continue Shopping
        </Link>
      </div>

      {/* Totals */}
      <div className='flex justify-end'>
        <section className='flex w-full max-w-[490px] flex-col gap-5 rounded-[10px] border border-brand-line px-4 py-5'>
          <h2 className='font-heading text-xl font-bold'>Bag total</h2>
          <dl className='flex flex-col gap-4 text-brand-ink'>
            <div className='flex justify-between'>
              <dt>
                Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </dt>
              <dd className='font-price'>{formatCurrency(bag.itemsPrice)}</dd>
            </div>
            <div className='flex justify-between'>
              <dt>Shipping</dt>
              <dd className='font-price'>
                {Number(bag.shippingPrice) === 0
                  ? 'Free'
                  : formatCurrency(bag.shippingPrice)}
              </dd>
            </div>
            <div className='flex justify-between'>
              <dt>Tax</dt>
              <dd className='font-price'>{formatCurrency(bag.taxPrice)}</dd>
            </div>
            <div className='flex justify-between border-t border-brand-line pt-4 font-semibold'>
              <dt>Total</dt>
              <dd className='font-price'>{formatCurrency(bag.totalPrice)}</dd>
            </div>
          </dl>
          {/* Phones use the checkout bar at the bottom instead */}
          <button
            type='button'
            disabled={isPending}
            onClick={checkout}
            className='hidden h-16 items-center justify-center gap-2 rounded-lg bg-brand-yellow text-lg font-semibold text-brand-ink transition-opacity hover:opacity-90 disabled:opacity-70 md:flex'
          >
            {isPending && <Loader className='size-5 animate-spin' />}
            Proceed to checkout
          </button>
        </section>
      </div>

      <MobileActionBar className='flex items-center justify-between gap-4'>
        <div className='flex flex-col'>
          <span className='text-xs text-brand-gray'>
            Total ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </span>
          <span className='font-price text-lg font-semibold text-brand-ink'>
            {formatCurrency(bag.totalPrice)}
          </span>
        </div>
        <button
          type='button'
          disabled={isPending}
          onClick={checkout}
          className='flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-yellow px-6 font-semibold text-brand-ink transition-opacity hover:opacity-90 disabled:opacity-70'
        >
          {isPending && <Loader className='size-5 animate-spin' />}
          Checkout
        </button>
      </MobileActionBar>
    </div>
  );
};

export default BagTable;
