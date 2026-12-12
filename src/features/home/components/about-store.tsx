import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { FAQS } from '@/features/faq/faqs';
import { RETURN_WINDOW_DAYS } from '@/lib/structured-data';
import { formatCurrency } from '@/lib/utils';

const HOME_FAQS = FAQS.filter((item) => item.home);

// Who the store is and the questions parents ask most, in plain text on the
// home page: search engines and AI assistants read it to understand the
// store, and the answers match the FAQ page (features/faq/faqs.tsx).
const AboutStore = () => {
  const free = formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false });
  const { name, country, contact } = siteConfig;

  return (
    <section
      aria-labelledby='about-store'
      className='wrapper grid gap-10 !pb-0 !pt-16 md:!pt-24 lg:grid-cols-2 lg:gap-16'
    >
      <div className='flex flex-col gap-4'>
        <h2 id='about-store' className='section-title'>
          Toys and thoughtful gifts for little ones in {country.name}
        </h2>
        <p className='text-[15px] leading-relaxed text-brand-body md:text-base'>
          {name} is an online toy and gift shop for babies, toddlers and young
          children. We pick toys that help little ones play, learn and grow,
          from cot mobiles for the nursery to eco-friendly toys for curious
          hands, plus thoughtful gifts for birthdays and new arrivals.
        </p>
        <ul className='flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed text-brand-body md:text-base'>
          <li>
            Island-wide delivery across {country.name}, free on orders over{' '}
            {free}.
          </li>
          <li>Pay by cash on delivery or bank transfer.</li>
          <li>
            Returns within {RETURN_WINDOW_DAYS} days of delivery if something
            isn&apos;t right.
          </li>
          <li>
            Friendly help {contact.hours.days}, {contact.hours.time}, by phone,
            WhatsApp or email.
          </li>
        </ul>
        <p className='text-[15px] leading-relaxed text-brand-body md:text-base'>
          <Link
            href='/search'
            className='font-semibold text-brand-teal hover:underline'
          >
            Browse all toys and gifts
          </Link>{' '}
          or{' '}
          <Link
            href='/contact'
            className='font-semibold text-brand-teal hover:underline'
          >
            contact the {name} team
          </Link>
          .
        </p>
      </div>

      <div className='flex flex-col gap-4'>
        <h2 className='section-title'>Questions parents ask</h2>
        <div className='flex flex-col gap-5'>
          {HOME_FAQS.map((item) => (
            <div key={item.q} className='flex flex-col gap-1.5'>
              <h3 className='text-base font-bold text-brand-navy md:text-lg'>
                {item.q}
              </h3>
              <p className='text-[15px] leading-relaxed text-brand-body'>
                {item.a}
              </p>
            </div>
          ))}
        </div>
        <Link
          href='/faq'
          className='w-fit text-[15px] font-semibold text-brand-teal hover:underline'
        >
          Read all frequently asked questions
        </Link>
      </div>
    </section>
  );
};

export default AboutStore;
