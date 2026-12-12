import Link from 'next/link';
import {
  CircleHelpIcon,
  MailIcon,
  PhoneIcon,
  TruckIcon,
  UserRoundIcon,
} from 'lucide-react';
import { getSession } from '@/lib/auth/guards';
import { emailHref, phoneHref, siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { formatCurrency } from '@/lib/utils';

// Thin teal strip above the header: contact details, the free shipping
// offer and the account links. Phones show only the offer (the tab bar has
// sign-in).
const Toolbar = async () => {
  const session = await getSession();

  return (
    <div className='w-full bg-brand-teal text-[13px] font-medium text-white'>
      <div className='wrapper flex h-10 items-center justify-center gap-6 !py-0 md:justify-between'>
        <div className='hidden items-center gap-6 lg:flex'>
          <a
            href={phoneHref}
            className='flex items-center gap-1.5 hover:underline'
          >
            <PhoneIcon className='size-3.5' aria-hidden='true' />
            {siteConfig.contact.phone}
          </a>
          <a
            href={emailHref}
            className='flex items-center gap-1.5 hover:underline'
          >
            <MailIcon className='size-3.5' aria-hidden='true' />
            {siteConfig.contact.email}
          </a>
        </div>
        <p className='flex items-center gap-2'>
          <TruckIcon className='size-4' aria-hidden='true' />
          <span>
            Free shipping on orders over{' '}
            <strong className='font-bold text-white underline decoration-brand-yellow decoration-2 underline-offset-4'>
              {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}
            </strong>
          </span>
        </p>
        <div className='hidden items-center gap-5 md:flex'>
          <Link
            href='/faq'
            className='flex items-center gap-1.5 hover:underline'
          >
            <CircleHelpIcon className='size-3.5' aria-hidden='true' />
            Help
          </Link>
          {session ? (
            <span className='flex items-center gap-1.5'>
              <UserRoundIcon className='size-3.5' aria-hidden='true' />
              Hi, {session.user?.name?.split(' ')[0] ?? 'there'}!
            </span>
          ) : (
            <span className='flex items-center gap-1.5'>
              <UserRoundIcon className='size-3.5' aria-hidden='true' />
              <Link href='/sign-in' className='hover:underline'>
                Login
              </Link>
              <span aria-hidden='true'>/</span>
              <Link href='/sign-up' className='hover:underline'>
                Register
              </Link>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
