import Image from 'next/image';
import Link from 'next/link';
import { emailHref, phoneHref, siteConfig } from '@/config/site';
import { socialIcons, type SocialName } from '@/components/shared/social-icons';

const accountLinks = [
  { title: 'Track my order', href: '/user/profile?tab=orders' },
  { title: 'My profile', href: '/user/profile?tab=details' },
  { title: 'Shopping bag', href: '/bag' },
  { title: 'Shop all products', href: '/search' },
  { title: "FAQ's", href: '/faq' },
  { title: 'Blog', href: '/blog' },
];

const socials = [
  { name: 'Instagram', href: siteConfig.socials.instagram },
  { name: 'Facebook', href: siteConfig.socials.facebook },
  { name: 'Pinterest', href: siteConfig.socials.pinterest },
] satisfies { name: SocialName; href: string }[];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='relative overflow-hidden text-brand-ink'>
      <Image
        src='/images/home/footer-bg.jpg'
        alt=''
        fill
        sizes='100vw'
        className='-z-10 object-cover object-[center_75%]'
      />
      <div className='wrapper flex flex-col gap-10 !pb-48 !pt-16 md:flex-row md:gap-20 md:!pb-56 lg:!pb-64 lg:!pt-24'>
        <div className='flex flex-col gap-8'>
          <div className='flex flex-col gap-4'>
            <Link href='/'>
              <Image
                src='/images/brand/logo.svg'
                alt={`${siteConfig.name} logo`}
                width={830}
                height={850}
                priority
                className='h-[80px] w-auto md:h-[132px]'
              />
            </Link>
            <p className='max-w-[243px] leading-[1.4] text-brand-ink2'>
              {siteConfig.tagline}
            </p>
          </div>
          <div className='flex gap-4'>
            {socials.map((s) => {
              const Icon = socialIcons[s.name];
              return (
                <a
                  key={s.name}
                  href={s.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={s.name}
                  className='flex-center size-10 rounded-full bg-brand-blue text-white transition hover:scale-110 hover:bg-brand-blue/90'
                >
                  <Icon className='size-5' aria-hidden='true' />
                </a>
              );
            })}
          </div>
        </div>

        <div className='flex flex-col gap-7'>
          <h3 className='text-xl font-bold leading-[1.4] text-brand-ink2'>
            My account
          </h3>
          <ul className='flex flex-col gap-4 leading-[1.4]'>
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  // The blog loads only when its link is clicked, not when
                  // the footer scrolls into view
                  prefetch={link.href === '/blog' ? false : undefined}
                  className='hover:text-brand-blue'
                >
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className='flex flex-col gap-7'>
          <h3 className='text-xl font-bold leading-[1.4] text-brand-ink2'>
            Customer service
          </h3>
          <ul className='flex flex-col gap-4 leading-[1.4]'>
            <li>
              Call us or Whatsapp:{' '}
              <a href={phoneHref} className='text-brand-blue'>
                {siteConfig.contact.phone}
              </a>
            </li>
            <li>
              Email us:{' '}
              <a href={emailHref} className='text-brand-blue'>
                {siteConfig.contact.email}
              </a>
            </li>
            <li>
              <Link href='/contact' className='text-brand-blue hover:underline'>
                Send us a message
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className='absolute inset-x-0 bottom-0 flex flex-col items-center gap-1.5 pb-4 text-center text-sm text-brand-ink2 sm:flex-row sm:justify-center sm:gap-4'>
        <span>
          &copy; {currentYear} {siteConfig.name}. All Rights Reserved
        </span>
        <nav aria-label='Legal' className='flex gap-4'>
          <Link
            href='/privacy-policy'
            className='hover:text-brand-blue hover:underline'
          >
            Privacy Policy
          </Link>
          <Link
            href='/terms-and-conditions'
            className='hover:text-brand-blue hover:underline'
          >
            Terms &amp; Conditions
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
