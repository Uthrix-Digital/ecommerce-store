'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Minus, Loader, ShoppingBag } from 'lucide-react';
import { Bag, BagItem } from '@/features/bag/types';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { addItemToBag, removeItemFromBag } from '@/features/bag/actions';
import { useTransition } from 'react';
import { cn } from '@/lib/utils';
import { markInstallEngagement } from '@/features/pwa/install-store';
import { track } from '@/features/analytics/track';

// size 'lg' is the bigger touch target used in the mobile buy bar
const AddToBag = ({
  bag,
  item,
  size = 'default',
}: {
  bag?: Bag;
  item: BagItem;
  size?: 'default' | 'lg';
}) => {
  const lg = size === 'lg';
  const stepButtonClass = cn(
    'flex items-center justify-center hover:bg-brand-teal/10 disabled:opacity-60',
    lg ? 'w-12' : 'w-10'
  );
  const router = useRouter();
  const { toast } = useToast();

  const [isPending, startTransition] = useTransition();

  const handleAddToBag = async () => {
    startTransition(async () => {
      const res = await addItemToBag(item);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
        return;
      }

      // Handle success add to bag
      markInstallEngagement();
      track({
        name: 'add_to_cart',
        value: Number(item.price),
        items: [
          {
            id: item.productId,
            name: item.name,
            price: Number(item.price),
            quantity: 1,
          },
        ],
      });
      toast({
        description: res.message,
        action: (
          <ToastAction
            className='bg-primary text-white hover:bg-gray-800'
            altText='Go To Bag'
            onClick={() => router.push('/bag')}
          >
            Go To Bag
          </ToastAction>
        ),
      });
    });
  };

  // Handle remove from bag
  const handleRemoveFromBag = async () => {
    startTransition(async () => {
      const res = await removeItemFromBag(item.productId);

      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });

      return;
    });
  };

  // Check if item is in bag
  const existItem =
    bag && bag.items.find((x) => x.productId === item.productId);

  // In the bag: quantity stepper (− qty +) from the design
  return existItem ? (
    <div className='flex flex-wrap items-center gap-3'>
      <div
        className={cn(
          'flex items-stretch overflow-hidden rounded-full border-2 border-brand-teal text-brand-teal',
          lg ? 'h-12' : 'h-10'
        )}
      >
        <button
          type='button'
          aria-label='Remove one'
          onClick={handleRemoveFromBag}
          disabled={isPending}
          className={stepButtonClass}
        >
          <Minus className='size-4' />
        </button>
        <span className='flex min-w-[54px] items-center justify-center border-x-2 border-brand-teal font-semibold text-brand-ink'>
          {isPending ? (
            <Loader className='size-4 animate-spin text-brand-teal' />
          ) : (
            existItem.qty
          )}
        </span>
        <button
          type='button'
          aria-label='Add one more'
          onClick={handleAddToBag}
          disabled={isPending}
          className={stepButtonClass}
        >
          <Plus className='size-4' />
        </button>
      </div>
      <Link
        href='/bag'
        className='text-sm font-semibold text-brand-teal hover:underline'
      >
        View bag
      </Link>
    </div>
  ) : (
    <button
      type='button'
      onClick={handleAddToBag}
      disabled={isPending}
      className={cn(
        'inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-teal px-4 font-bold text-white transition-colors hover:bg-brand-teal-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70',
        lg ? 'h-12 text-base' : 'h-10 text-sm'
      )}
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <ShoppingBag className='size-4' />
      )}
      Add to bag
    </button>
  );
};

export default AddToBag;
