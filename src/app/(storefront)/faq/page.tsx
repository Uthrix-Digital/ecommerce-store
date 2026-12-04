import Link from 'next/link';
import { Metadata } from 'next';
import { Minus, Plus } from 'lucide-react';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import JsonLd from '@/components/shared/json-ld';
import { faqJsonLd } from '@/lib/structured-data';
import { emailHref, siteConfig } from '@/config/site';
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  TAX_RATE,
} from '@/features/bag/pricing';
import { formatCurrency } from '@/lib/utils';

export const metadata: Metadata = {
  title: "FAQ's",
  description:
    'Answers to common questions about orders, delivery and payment.',
  alternates: { canonical: '/faq' },
};

const linkClass = 'font-semibold text-brand-blue hover:underline';

// Answers describe how the store currently works (see features/bag/pricing.ts,
// config PAYMENT_METHODS and the orders flow). Update them if that changes.
// `text` is the same answer in plain words for search engines and AI
// assistants (FAQPage structured data): keep the two saying the same thing.
const free = formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false });
const fee = formatCurrency(SHIPPING_FEE, { cents: false });

const FAQS: { q: string; a: React.ReactNode; text: string }[] = [
  {
    q: 'How will my order be delivered to me?',
    text: `We are an online-only store and ship every order to the delivery address you enter at checkout. Shipping is free on orders over ${free}; smaller orders have a flat ${fee} shipping fee. You will see the exact shipping cost in your bag before you pay.`,
    a: (
      <>
        We are an online-only store and ship every order to the delivery address
        you enter at checkout. Shipping is free on orders over{' '}
        {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}; smaller
        orders have a flat {formatCurrency(SHIPPING_FEE, { cents: false })}{' '}
        shipping fee. You will see the exact shipping cost in your bag before
        you pay.
      </>
    ),
  },
  {
    q: 'What do I need to know?',
    text: `You need an account to check out, so register or log in first (anything already in your bag is kept). We accept cash on delivery (you pay in cash when your order arrives) and bank transfer (after you place your order, your order page shows our bank details and the amount; you transfer it and upload the slip there or send it to us on WhatsApp). A ${TAX_RATE * 100}% tax is added to your items at checkout and shown separately in your order summary.`,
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
        first (anything already in your bag is kept). We accept cash on delivery
        (you pay in cash when your order arrives) and bank transfer (after you
        place your order, your order page shows our bank details and the amount;
        you transfer it and upload the slip there or send it to us on WhatsApp).
        A {TAX_RATE * 100}% tax is added to your items at checkout and shown
        separately in your order summary.
      </>
    ),
  },
  {
    q: 'How will I know if order is placed successfully?',
    text: 'After you click Place order you are taken to your order page, which shows your order number, items, delivery address and payment status. Once your payment is confirmed, we also send a receipt to the email address on your account.',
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
    text: 'Log in and open My orders. Each order shows whether it has been paid and whether it has been delivered, with the date of each.',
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
    text: `Orders can't be cancelled from your account yet. Please contact us or email ${siteConfig.contact.email} as soon as possible with your order number and we'll help.`,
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
      <JsonLd data={faqJsonLd(FAQS)} />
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
