'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Minus, Loader, ShoppingCart } from 'lucide-react';
import { Cart, CartItem } from '@/features/cart/types';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { addItemToCart, removeItemFromCart } from '@/features/cart/actions';
import { useTransition } from 'react';

const AddToCart = ({ cart, item }: { cart?: Cart; item: CartItem }) => {
  const router = useRouter();
  const { toast } = useToast();

  const [isPending, startTransition] = useTransition();

  const handleAddToCart = async () => {
    startTransition(async () => {
      const res = await addItemToCart(item);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
        return;
      }

      // Handle success add to cart
      toast({
        description: res.message,
        action: (
          <ToastAction
            className='bg-primary text-white hover:bg-gray-800'
            altText='Go To Cart'
            onClick={() => router.push('/cart')}
          >
            Go To Cart
          </ToastAction>
        ),
      });
    });
  };

  // Handle remove from cart
  const handleRemoveFromCart = async () => {
    startTransition(async () => {
      const res = await removeItemFromCart(item.productId);

      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });

      return;
    });
  };

  // Check if item is in cart
  const existItem =
    cart && cart.items.find((x) => x.productId === item.productId);

  // In the cart: quantity stepper (− qty +) from the design
  return existItem ? (
    <div className='flex flex-wrap items-center gap-3'>
      <div className='flex h-[34px] items-stretch overflow-hidden rounded-lg border-2 border-brand-blue text-brand-blue'>
        <button
          type='button'
          aria-label='Remove one'
          onClick={handleRemoveFromCart}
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
          onClick={handleAddToCart}
          disabled={isPending}
          className='flex w-[34px] items-center justify-center hover:bg-brand-blue/10 disabled:opacity-60'
        >
          <Plus className='size-4' />
        </button>
      </div>
      <Link
        href='/cart'
        className='text-sm font-semibold text-brand-blue hover:underline'
      >
        View cart
      </Link>
    </div>
  ) : (
    <button
      type='button'
      onClick={handleAddToCart}
      disabled={isPending}
      className='inline-flex h-[34px] w-full items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70'
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <ShoppingCart className='size-4' />
      )}
      Add to cart
    </button>
  );
};

export default AddToCart;
