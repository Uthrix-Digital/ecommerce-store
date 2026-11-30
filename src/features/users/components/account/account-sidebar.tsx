import Image from 'next/image';
import Link from 'next/link';
import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  MapPinIcon,
  PackageIcon,
  Trash2Icon,
  UserIcon,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const ACCOUNT_TABS = [
  'orders',
  'details',
  'address',
  'security',
  'delete',
] as const;

export type AccountTab = (typeof ACCOUNT_TABS)[number];

export const isAccountTab = (value: unknown): value is AccountTab =>
  ACCOUNT_TABS.includes(value as AccountTab);

// /user/profile?tab=… shows one section at a time
export const accountTabHref = (tab: AccountTab) => `/user/profile?tab=${tab}`;

const TAB_LINKS: { id: AccountTab; label: string; icon: LucideIcon }[] = [
  { id: 'orders', label: 'My orders', icon: PackageIcon },
  { id: 'details', label: 'Account details', icon: UserIcon },
  { id: 'address', label: 'Shipping address', icon: MapPinIcon },
  { id: 'security', label: 'Password & security', icon: KeyRoundIcon },
  { id: 'delete', label: 'Delete account', icon: Trash2Icon },
];

// Profile summary + the tabs that choose which section the page shows
const AccountSidebar = ({
  active,
  name,
  email,
  image,
  memberSince,
  isAdmin,
}: {
  active: AccountTab;
  name: string;
  email: string;
  image: string | null;
  memberSince: string;
  isAdmin: boolean;
}) => {
  return (
    <aside className='flex flex-col gap-5 lg:sticky lg:top-6'>
      <div className='flex flex-col items-center gap-3 rounded-2xl border border-brand-line bg-white p-6 text-center'>
        {image ? (
          <Image
            src={image}
            alt=''
            width={96}
            height={96}
            className='size-24 rounded-full object-cover ring-4 ring-brand-blue/10'
          />
        ) : (
          <span
            aria-hidden='true'
            className='flex size-24 items-center justify-center rounded-full bg-brand-blue font-heading text-4xl font-bold text-white ring-4 ring-brand-blue/10'
          >
            {name.charAt(0).toUpperCase() || 'U'}
          </span>
        )}
        <div className='min-w-0 max-w-full'>
          <p className='truncate font-heading text-xl font-bold text-brand-ink'>
            {name}
          </p>
          <p className='truncate text-sm text-brand-body'>{email}</p>
        </div>
        <p className='text-xs text-brand-gray'>Member since {memberSince}</p>
      </div>

      <nav
        aria-label='Account sections'
        className='rounded-2xl border border-brand-line bg-white p-2'
      >
        <ul className='flex gap-1 overflow-x-auto lg:flex-col'>
          {TAB_LINKS.map(({ id, label, icon: Icon }) => (
            <li key={id} className='shrink-0'>
              <Link
                href={accountTabHref(id)}
                scroll={false}
                aria-current={active === id ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors',
                  active === id
                    ? id === 'delete'
                      ? 'bg-destructive text-white'
                      : 'bg-brand-blue text-white'
                    : id === 'delete'
                      ? 'text-destructive hover:bg-destructive/10'
                      : 'text-brand-ink2 hover:bg-brand-blue/10 hover:text-brand-blue'
                )}
              >
                <Icon className='size-4 shrink-0' aria-hidden='true' />
                {label}
              </Link>
            </li>
          ))}
          {isAdmin && (
            <li className='shrink-0 lg:mt-1 lg:border-t lg:border-brand-line lg:pt-1'>
              <Link
                href='/admin/overview'
                className='flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-brand-ink2 transition-colors hover:bg-brand-blue/10 hover:text-brand-blue'
              >
                <LayoutDashboardIcon
                  className='size-4 shrink-0'
                  aria-hidden='true'
                />
                Admin dashboard
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </aside>
  );
};

export default AccountSidebar;
