'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

export const NAV_LINKS = [
  { title: 'Home', href: '/' },
  { title: 'Shop', href: '/search' },
  { title: 'New Arrivals', href: '/search?sort=newest' },
  { title: 'Top Rated', href: '/search?sort=rating' },
  { title: 'Blog', href: '/blog' },
];

const NavLinks = ({ className }: { className?: string }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const current = query ? `${pathname}?${query}` : pathname;

  return (
    <nav className={className}>
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            'whitespace-nowrap py-2.5 text-base font-bold text-foreground transition-colors hover:text-brand-blue',
            current === link.href && 'text-brand-blue'
          )}
        >
          {link.title}
        </Link>
      ))}
    </nav>
  );
};

export default NavLinks;
