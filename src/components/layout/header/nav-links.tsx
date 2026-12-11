'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { navLinkClass } from '@/components/layout/header/styles';

export const NAV_LINKS = [
  { title: 'Home', href: '/' },
  { title: 'Shop', href: '/search' },
  { title: 'New Arrivals', href: '/search?category=new-arrivals' },
  // The Categories drawer button (passed in as `categories`) goes here
  { title: 'Contact', href: '/contact' },
];

// Order: Home, Shop, New Arrivals, Categories, Contact. The blog is linked
// from the footer only.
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
          {link.href === '/contact' && categories}
          <Link
            href={link.href}
            aria-current={current === link.href ? 'page' : undefined}
            className={cn(
              navLinkClass,
              current === link.href && 'text-brand-teal'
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
