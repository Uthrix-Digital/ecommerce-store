import Image from 'next/image';
import Link from 'next/link';
import { getMyCart } from '@/features/cart/queries';

const getCartCount = async () => {
  try {
    const cart = await getMyCart();
    return cart?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0;
  } catch {
    // No cart cookie yet (first visit)
    return 0;
  }
};

const CartLink = async () => {
  const count = await getCartCount();

  return (
    <Link
      href='/cart'
      aria-label={`Cart (${count} items)`}
      className='relative inline-flex size-10 items-center justify-center'
    >
      <Image src='/images/icons/cart.svg' alt='' width={28} height={28} />
      {count > 0 && (
        <span className='absolute right-0.5 top-1 flex size-[15px] items-center justify-center rounded-full bg-[#E3B110] font-price text-[10px] font-medium leading-none text-black'>
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  );
};

export default CartLink;
