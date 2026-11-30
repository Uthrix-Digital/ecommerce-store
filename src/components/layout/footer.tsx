import Image from 'next/image';
import Link from 'next/link';
import { APP_NAME } from '@/config';
import { CONTACT, emailHref, phoneHref } from '@/features/contact/info';

const accountLinks = [
  { title: 'Track my order', href: '/user/profile?tab=orders' },
  { title: 'My profile', href: '/user/profile?tab=details' },
  { title: 'Shopping cart', href: '/cart' },
  { title: 'Shop all toys', href: '/search' },
  { title: "FAQ's", href: '/faq' },
];

const socials = [
  { name: 'Instagram', icon: '/images/icons/instagram.svg' },
  { name: 'Twitter', icon: '/images/icons/twitter.svg' },
  { name: 'Facebook', icon: '/images/icons/facebook.svg' },
  { name: 'Pinterest', icon: '/images/icons/pinterest.svg' },
];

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
                src='/images/brand/logo.png'
                alt={`${APP_NAME} logo`}
                width={215}
                height={79}
                className='h-[60px] w-auto md:h-[79px]'
              />
            </Link>
            <p className='max-w-[243px] leading-[1.4] text-brand-ink2'>
              Thoughtfully chosen toys that help little ones play, learn and
              grow.
            </p>
          </div>
          <div className='flex gap-4'>
            {socials.map((s) => (
              <a
                key={s.name}
                href='#'
                aria-label={s.name}
                className='transition-transform hover:scale-110'
              >
                <Image src={s.icon} alt='' width={35} height={35} />
              </a>
            ))}
          </div>
        </div>

        <div className='flex flex-col gap-7'>
          <h3 className='text-xl font-bold leading-[1.4] text-brand-ink2'>
            My account
          </h3>
          <ul className='flex flex-col gap-4 leading-[1.4]'>
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className='hover:text-brand-blue'>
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
            <li>{CONTACT.hours}</li>
            <li>{CONTACT.hoursTime}</li>
            <li>
              Call us:{' '}
              <a href={phoneHref} className='text-brand-blue'>
                {CONTACT.phone}
              </a>
            </li>
            <li>
              Email us:{' '}
              <a href={emailHref} className='text-brand-blue'>
                {CONTACT.email}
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
          &copy; {currentYear} {APP_NAME}. All Rights Reserved
        </span>
        <nav aria-label='Legal' className='flex gap-4'>
          <Link href='/privacy-policy' className='hover:text-brand-blue hover:underline'>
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
