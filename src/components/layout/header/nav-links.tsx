'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

export const NAV_LINKS = [
  { title: 'Home', href: '/' },
  { title: 'Shop', href: '/search' },
  { title: 'New Arrivals', href: '/search?category=new-arrivals' },
  // The Categories drawer button (passed in as `categories`) goes here
  { title: 'Blog', href: '/blog' },
  { title: 'Contact', href: '/contact' },
];

// Order: Home, Shop, New Arrivals, Categories, Blog, Contact
const NavLinks = ({
  className,
  categories,
}: {
  className?: string;
  categories?: React.ReactNode;
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const current = query ? `${pathname}?${query}` : pathname;

  return (
    <nav className={className}>
      {NAV_LINKS.map((link) => (
        <Fragment key={link.href}>
          {link.href === '/blog' && categories}
          <Link
            href={link.href}
            className={cn(
              'whitespace-nowrap py-2.5 text-base font-bold text-foreground transition-colors hover:text-brand-blue',
              current === link.href && 'text-brand-blue'
            )}
          >
            {link.title}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
};

export default NavLinks;
