import Image from 'next/image';
import Link from 'next/link';
import { getSession } from '@/lib/auth/guards';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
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
      {/* Phones: just the shipping offer, centred (the tab bar has sign-in) */}
      <div className='wrapper relative flex h-full items-center justify-center !py-0 text-sm font-bold md:justify-between md:text-base'>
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
          <span className='hidden md:block'>
            Hi, {session.user?.name?.split(' ')[0] ?? 'there'}!
          </span>
        ) : (
          <div className='hidden items-center gap-10 md:flex'>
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
