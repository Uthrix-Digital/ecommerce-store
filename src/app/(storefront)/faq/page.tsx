import Link from 'next/link';
import { Metadata } from 'next';
import { Minus, Plus } from 'lucide-react';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import { emailHref, siteConfig } from '@/config/site';
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  TAX_RATE,
} from '@/features/cart/pricing';
import { formatCurrency } from '@/lib/utils';

export const metadata: Metadata = {
  title: "FAQ's",
  description:
    'Answers to common questions about orders, delivery and payment.',
};

const linkClass = 'font-semibold text-brand-blue hover:underline';

// Answers describe how the store currently works (see features/cart/pricing.ts,
// config PAYMENT_METHODS and the orders flow). Update them if that changes.
const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: 'How will my order be delivered to me?',
    a: (
      <>
        We are an online-only store and ship every order to the delivery address
        you enter at checkout. Shipping is free on orders over{' '}
        {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}; smaller
        orders have a flat {formatCurrency(SHIPPING_FEE, { cents: false })}{' '}
        shipping fee. You will see the exact shipping cost in your cart before
        you pay.
      </>
    ),
  },
  {
    q: 'What do I need to know?',
    a: (
      <>
        You need an account to check out, so{' '}
        <Link href='/sign-up' className={linkClass}>
          register
        </Link>{' '}
        or{' '}
        <Link href='/sign-in' className={linkClass}>
          log in
        </Link>{' '}
        first (anything already in your cart is kept). We accept cash on
        delivery only: you pay in cash when your order arrives. A{' '}
        {TAX_RATE * 100}% tax is added to your items at checkout and shown
        separately in your order summary.
      </>
    ),
  },
  {
    q: 'How will I know if order is placed successfully?',
    a: (
      <>
        After you click <strong>Place order</strong> you are taken to your order
        page, which shows your order number, items, delivery address and payment
        status. Once your payment is confirmed, we also send a receipt to the
        email address on your account.
      </>
    ),
  },
  {
    q: 'How do I check the status of my order?',
    a: (
      <>
        Log in and open{' '}
        <Link href='/user/orders' className={linkClass}>
          My orders
        </Link>
        . Each order shows whether it has been paid and whether it has been
        delivered, with the date of each.
      </>
    ),
  },
  {
    q: 'Can I cancel my order?',
    a: (
      <>
        Orders can&apos;t be cancelled from your account yet. Please{' '}
        <Link href='/contact' className={linkClass}>
          contact us
        </Link>{' '}
        or email{' '}
        <a href={emailHref} className={linkClass}>
          {siteConfig.contact.email}
        </a>{' '}
        as soon as possible with your order number and we&apos;ll help.
      </>
    ),
  },
];

const FaqPage = () => {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: "FAQ's" }]} />
      <div className='wrapper flex flex-col gap-10 !pb-24 !pt-10'>
        <h1 className='section-title'>FAQ&apos;s</h1>

        <div className='flex flex-col rounded-[10px] border-2 border-brand-line px-5 py-4 md:px-[30px] md:py-6'>
          {FAQS.map((item, i) => (
            <details key={item.q} open={i === 0} className='group py-3'>
              <summary className='flex cursor-pointer list-none items-center gap-4 text-lg text-brand-ink transition-colors hover:text-brand-blue md:text-[22px] [&::-webkit-details-marker]:hidden'>
                <Plus
                  className='size-6 shrink-0 group-open:hidden'
                  strokeWidth={1.5}
                  aria-hidden
                />
                <Minus
                  className='hidden size-6 shrink-0 group-open:block'
                  strokeWidth={1.5}
                  aria-hidden
                />
                {item.q}
              </summary>
              <p className='pb-2 pt-5 text-base leading-[1.4] text-brand-ink md:text-lg'>
                {item.a}
              </p>
            </details>
          ))}
        </div>

        <p className='text-center text-brand-ink2'>
          Still have a question?{' '}
          <Link href='/contact' className={linkClass}>
            Get in touch
          </Link>
        </p>
      </div>
    </>
  );
};

export default FaqPage;
