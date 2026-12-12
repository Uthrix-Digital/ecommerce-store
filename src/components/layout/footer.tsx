import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronsRightIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  type LucideIcon,
} from 'lucide-react';
import { emailHref, phoneHref, siteConfig } from '@/config/site';
import { socialIcons, type SocialName } from '@/components/shared/social-icons';

type FooterLink = { title: string; href: string; prefetch?: false };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { title: 'Shop all products', href: '/search' },
      { title: 'New arrivals', href: '/search?category=new-arrivals' },
      { title: 'Shopping bag', href: '/bag' },
      { title: 'Watchlist', href: '/watchlist' },
      // The blog loads only when its link is clicked, not when the footer
      // scrolls into view
      { title: 'Blog', href: '/blog', prefetch: false },
    ],
  },
  {
    title: 'My account',
    links: [
      { title: 'Track my order', href: '/user/profile?tab=orders' },
      { title: 'My profile', href: '/user/profile?tab=details' },
      { title: 'Sign in', href: '/sign-in' },
      { title: 'Create an account', href: '/sign-up' },
    ],
  },
  {
    title: 'Customer care',
    links: [
      { title: 'Contact us', href: '/contact' },
      { title: "FAQ's", href: '/faq' },
      { title: 'Privacy policy', href: '/privacy-policy' },
      { title: 'Terms & conditions', href: '/terms-and-conditions' },
    ],
  },
];

const socials = (
  [
    { name: 'Instagram', href: siteConfig.socials.instagram },
    { name: 'Facebook', href: siteConfig.socials.facebook },
    { name: 'Pinterest', href: siteConfig.socials.pinterest },
  ] satisfies { name: SocialName; href: string }[]
).filter((s) => s.href); // networks left empty in config/site.ts are hidden

const contacts: {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
  color: string;
}[] = [
  {
    icon: PhoneIcon,
    label: 'Call or WhatsApp',
    value: siteConfig.contact.phone,
    href: phoneHref,
    color: 'bg-brand-teal-bright',
  },
  {
    icon: MailIcon,
    label: 'Email us',
    value: siteConfig.contact.email,
    href: emailHref,
    color: 'bg-brand-rose',
  },
  {
    icon: ClockIcon,
    label: siteConfig.contact.hours.days,
    value: siteConfig.contact.hours.time,
    color: 'bg-brand-orange',
  },
  {
    icon: MapPinIcon,
    label: 'We deliver',
    value: `Island-wide, ${siteConfig.country.name}`,
    color: 'bg-[#2E9BEA]',
  },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='relative overflow-hidden bg-brand-navy text-white/75'>
      {/* Contact strip */}
      <div className='wrapper grid grid-cols-1 gap-6 !py-10 sm:grid-cols-2 lg:grid-cols-4'>
        {contacts.map((c) => {
          const Icon = c.icon;
          const value = (
            <span className='block truncate text-lg font-bold text-white'>
              {c.value}
            </span>
          );
          return (
            <div key={c.label} className='flex min-w-0 items-center gap-4'>
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-full text-white ring-4 ring-white/10 ${c.color}`}
              >
                <Icon className='size-5' aria-hidden='true' />
              </span>
              <div className='min-w-0'>
                <span className='block text-xs font-medium text-white/60'>
                  {c.label}
                </span>
                {c.href ? (
                  <a href={c.href} className='hover:text-brand-teal-bright'>
                    {value}
                  </a>
                ) : (
                  value
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className='wrapper !py-0'>
        <hr className='border-white/10' />
      </div>

      {/* Brand + link columns */}
      <div className='wrapper grid grid-cols-2 gap-x-6 gap-y-10 !pb-14 !pt-12 md:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12'>
        <div className='col-span-2 flex flex-col gap-5 md:col-span-4 lg:col-span-1'>
          <Link
            href='/'
            aria-label={`${siteConfig.name} home`}
            className='w-fit'
          >
            {/* White version of the logo for the dark background */}
            <Image
              src='/images/brand/logo.svg'
              alt={`${siteConfig.name} logo`}
              width={792}
              height={201}
              className='h-11 w-auto brightness-0 invert'
            />
          </Link>
          <p className='max-w-xs text-sm leading-relaxed'>
            {siteConfig.tagline} Toys and thoughtful gifts for little ones,
            delivered across {siteConfig.country.name}.
          </p>
          <div className='flex gap-2.5'>
            {socials.map((s) => {
              const Icon = socialIcons[s.name];
              return (
                <a
                  key={s.name}
                  href={s.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={s.name}
                  className='flex-center size-9 rounded-full border border-white/20 text-white transition-colors hover:border-brand-teal-bright hover:bg-brand-teal-bright'
                >
                  <Icon className='size-4' aria-hidden='true' />
                </a>
              );
            })}
          </div>
        </div>

        {columns.map((col) => (
          <nav
            key={col.title}
            aria-label={col.title}
            className='flex flex-col gap-5'
          >
            <h2 className='relative pb-3 text-lg font-bold text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-10 after:rounded-full after:bg-brand-teal-bright'>
              {col.title}
            </h2>
            <ul className='flex flex-col gap-3 text-sm'>
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={link.prefetch}
                    className='group inline-flex items-center gap-1.5 transition-colors hover:text-brand-teal-bright'
                  >
                    <ChevronsRightIcon
                      className='size-3.5 transition-transform group-hover:translate-x-0.5'
                      aria-hidden='true'
                    />
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Bottom bar */}
      <div className='bg-brand-teal text-white'>
        <div className='wrapper flex flex-col items-center gap-3 !py-4 text-center text-sm sm:flex-row sm:justify-between sm:text-left'>
          <div className='flex flex-col gap-1'>
            <span>
              &copy; {currentYear} {siteConfig.name}. All rights reserved.
            </span>
            <span className='text-xs text-white'>
              Designed and developed by{' '}
              <a
                href='https://uthrix.com/'
                target='_blank'
                rel='noopener noreferrer'
                className='font-bold text-white underline-offset-2 hover:underline'
              >
                Uthrix Digital
              </a>
            </span>
          </div>
          <ul
            aria-label='Ways to pay'
            className='flex flex-wrap justify-center gap-2 text-xs font-bold'
          >
            <li className='rounded-md bg-brand-teal-deep px-2.5 py-1'>
              Cash on delivery
            </li>
            <li className='rounded-md bg-brand-teal-deep px-2.5 py-1'>
              Bank transfer
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
