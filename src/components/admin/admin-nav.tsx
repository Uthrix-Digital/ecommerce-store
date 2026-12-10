'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  GalleryHorizontalIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  PackageIcon,
  MessageSquareQuoteIcon,
  ShoppingBagIcon,
  UsersIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const links = [
  { title: 'Overview', href: '/admin/overview', icon: LayoutDashboardIcon },
  { title: 'Products', href: '/admin/products', icon: PackageIcon },
  { title: 'Orders', href: '/admin/orders', icon: ShoppingBagIcon },
  { title: 'Users', href: '/admin/users', icon: UsersIcon },
  { title: 'Reviews', href: '/admin/reviews', icon: MessageSquareQuoteIcon },
  { title: 'Banners', href: '/admin/banners', icon: GalleryHorizontalIcon },
  { title: 'Bank accounts', href: '/admin/bank-accounts', icon: LandmarkIcon },
];

// Admin section links, used by the desktop sidebar and the mobile sheet
const AdminNav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const pathname = usePathname();

  return (
    <nav className='flex flex-col gap-1'>
      {links.map(({ title, href, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-brand-blue/10 text-brand-blue'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon className='size-4' aria-hidden='true' />
            {title}
          </Link>
        );
      })}
    </nav>
  );
};

export default AdminNav;
