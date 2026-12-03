import Image from 'next/image';
import { Metadata } from 'next';
import { Clock, Mail, PhoneCall } from 'lucide-react';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import ContactForm from '@/features/contact/components/contact-form';
import { emailHref, phoneHref, siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Questions about an order or a toy? Get in touch with us.',
  alternates: { canonical: '/contact' },
};

const CARDS = [
  {
    icon: PhoneCall,
    title: 'Phone number',
    lines: [siteConfig.contact.phone],
    href: phoneHref,
  },
  {
    icon: Mail,
    title: 'Email',
    lines: [siteConfig.contact.email],
    href: emailHref,
  },
  {
    icon: Clock,
    title: 'Support hours',
    lines: [siteConfig.contact.hours.days, siteConfig.contact.hours.time],
  },
];

const ContactPage = () => {
  return (
    <>
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />
      <div className='wrapper flex flex-col gap-10 !pb-24 !pt-10 md:gap-[38px]'>
        <h1 className='section-title'>Contact</h1>

        <ul className='grid grid-cols-1 gap-5 md:grid-cols-3'>
          {CARDS.map((card) => {
            const Icon = card.icon;
            const content = (
              <>
                <Icon
                  className='size-9 text-brand-blue'
                  strokeWidth={1.25}
                  aria-hidden
                />
                <span className='text-xl text-brand-ink'>{card.title}</span>
                <span className='flex flex-col text-brand-ink2'>
                  {card.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>
              </>
            );
            return (
              <li key={card.title}>
                {card.href ? (
                  <a
                    href={card.href}
                    className='flex h-full min-h-[162px] flex-col items-center justify-center gap-3 rounded-[10px] border border-brand-line px-6 py-6 text-center transition-colors hover:border-brand-blue'
                  >
                    {content}
                  </a>
                ) : (
                  <div className='flex h-full min-h-[162px] flex-col items-center justify-center gap-3 rounded-[10px] border border-brand-line px-6 py-6 text-center'>
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className='mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,675px)_minmax(0,502px)] lg:justify-between'>
          {/* Illustration in place of the map: the store is online-only */}
          <div className='relative flex aspect-[675/580] items-center justify-center overflow-hidden rounded-[4px]'>
            <Image
              src='/images/home/banner-joy.jpg'
              alt=''
              fill
              sizes='(min-width: 1024px) 675px, 100vw'
              className='object-cover'
            />
            <div className='relative flex h-[190px] w-[340px] items-center justify-center md:h-[230px] md:w-[420px]'>
              <Image
                src='/images/home/banner-joy-cloud.svg'
                alt=''
                width={331}
                height={178}
                className='absolute inset-0 size-full'
              />
              <div className='relative flex w-[240px] flex-col items-center gap-2 text-center md:w-[290px]'>
                <p className='font-heading text-[26px] font-bold leading-[1.2] text-brand-teal md:text-[32px]'>
                  We&apos;re here to help
                </p>
                <p className='text-sm font-medium text-brand-slate'>
                  We&apos;re an online-only store. Send us a message and
                  we&apos;ll get back to you soon.
                </p>
              </div>
            </div>
          </div>

          <section className='flex flex-col gap-10'>
            <h2 className='font-heading text-[28px] font-bold text-brand-ink'>
              Contact Us
            </h2>
            <ContactForm />
          </section>
        </div>
      </div>
    </>
  );
};

export default ContactPage;
