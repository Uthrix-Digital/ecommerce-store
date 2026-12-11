import Link from 'next/link';
import { Metadata } from 'next';
import { Minus, Plus } from 'lucide-react';
import PageBanner from '@/components/shared/page-banner';
import JsonLd from '@/components/shared/json-ld';
import { faqJsonLd } from '@/lib/structured-data';
import { emailHref, siteConfig } from '@/config/site';
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
} from '@/features/bag/pricing';
import { formatCurrency } from '@/lib/utils';

export const metadata: Metadata = {
  title: "FAQ's",
  description:
    'Answers to common questions about orders, delivery and payment.',
  alternates: { canonical: '/faq' },
};

const linkClass = 'font-semibold text-brand-teal hover:underline';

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
    text: `You need an account to check out, so register or log in first (anything already in your bag is kept). We accept cash on delivery (you pay in cash when your order arrives) and bank transfer (after you place your order, your order page shows our bank details and the amount; you transfer it and upload the slip there or send it to us on WhatsApp).`,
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
      <PageBanner
        title='Frequently asked questions'
        crumbs={[{ label: 'Home', href: '/' }, { label: "FAQ's" }]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-24 !pt-10 md:!pt-16'>
        <div className='mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-[24px] border border-brand-line bg-white p-4 md:gap-4 md:rounded-[32px] md:p-8'>
          {FAQS.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className='group rounded-2xl border border-brand-line bg-white transition-colors open:border-brand-teal/40 open:bg-brand-teal-soft/40'
            >
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-bold text-brand-navy transition-colors hover:text-brand-teal md:text-lg [&::-webkit-details-marker]:hidden'>
                <span>
                  {i + 1}. {item.q}
                </span>
                <span className='flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy group-open:border-brand-teal group-open:bg-brand-teal group-open:text-white'>
                  <Plus
                    className='size-4 group-open:hidden'
                    strokeWidth={2.25}
                    aria-hidden
                  />
                  <Minus
                    className='hidden size-4 group-open:block'
                    strokeWidth={2.25}
                    aria-hidden
                  />
                </span>
              </summary>
              <p className='px-5 pb-5 text-[15px] leading-relaxed text-brand-body'>
                {item.a}
              </p>
            </details>
          ))}
        </div>

        <p className='text-center text-brand-body'>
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
