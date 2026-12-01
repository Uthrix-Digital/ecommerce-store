'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Minus, Loader, ShoppingBag } from 'lucide-react';
import { Bag, BagItem } from '@/features/bag/types';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { addItemToBag, removeItemFromBag } from '@/features/bag/actions';
import { useTransition } from 'react';

const AddToBag = ({ bag, item }: { bag?: Bag; item: BagItem }) => {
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
      <div className='flex h-[34px] items-stretch overflow-hidden rounded-lg border-2 border-brand-blue text-brand-blue'>
        <button
          type='button'
          aria-label='Remove one'
          onClick={handleRemoveFromBag}
          disabled={isPending}
          className='flex w-[34px] items-center justify-center hover:bg-brand-blue/10 disabled:opacity-60'
        >
          <Minus className='size-4' />
        </button>
        <span className='flex min-w-[54px] items-center justify-center border-x-2 border-brand-blue font-semibold text-brand-ink'>
          {isPending ? (
            <Loader className='size-4 animate-spin text-brand-blue' />
          ) : (
            existItem.qty
          )}
        </span>
        <button
          type='button'
          aria-label='Add one more'
          onClick={handleAddToBag}
          disabled={isPending}
          className='flex w-[34px] items-center justify-center hover:bg-brand-blue/10 disabled:opacity-60'
        >
          <Plus className='size-4' />
        </button>
      </div>
      <Link
        href='/bag'
        className='text-sm font-semibold text-brand-blue hover:underline'
      >
        View bag
      </Link>
    </div>
  ) : (
    <button
      type='button'
      onClick={handleAddToBag}
      disabled={isPending}
      className='inline-flex h-[34px] w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70'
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
