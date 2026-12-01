import Image from 'next/image';
import Link from 'next/link';
import { getSession } from '@/lib/auth/guards';
import { FREE_SHIPPING_THRESHOLD } from '@/features/cart/pricing';
import { formatCurrency } from '@/lib/utils';

const Toolbar = async () => {
  const session = await getSession();

  return (
    <div className='relative h-[51px] w-full text-[#f7f7f6]'>
      {/* Scalloped wave background, stretched to full width */}
      <Image
        src='/images/home/toolbar-wave.svg'
        alt=''
        fill
        priority
        className='object-fill'
      />
      <div className='wrapper flex-between relative h-full !py-0 text-sm font-bold md:text-base'>
        <div className='flex items-center gap-2.5'>
          <Image
            src='/images/icons/free-shipping-white.svg'
            alt=''
            width={28}
            height={28}
          />
          <span>
            Free shipping on orders over{' '}
            {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}
          </span>
        </div>
        {session ? (
          <span className='hidden sm:block'>
            Hi, {session.user?.name?.split(' ')[0] ?? 'there'}!
          </span>
        ) : (
          <div className='flex items-center gap-6 md:gap-10'>
            <Link href='/sign-in' className='hover:underline'>
              Login
            </Link>
            <Link href='/sign-up' className='hover:underline'>
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Toolbar;
