import Image from 'next/image';
import Link from 'next/link';
import {
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  UserIcon,
} from 'lucide-react';
import { getSession } from '@/lib/auth/guards';
import { signOutUser } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

// Round profile picture (User.image, from Google) or the name's initial
const Avatar = ({
  name,
  image,
  size,
}: {
  name: string;
  image?: string | null;
  size: 32 | 40;
}) => {
  const sizeClass = size === 32 ? 'size-8 text-sm' : 'size-10 text-base';

  if (image) {
    return (
      <Image
        src={image}
        alt=''
        width={size}
        height={size}
        className={cn('shrink-0 rounded-full object-cover', sizeClass)}
      />
    );
  }

  return (
    <span
      aria-hidden='true'
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-brand-blue font-bold text-white',
        sizeClass
      )}
    >
      {name.charAt(0).toUpperCase() || 'U'}
    </span>
  );
};

const menuItemClass = 'cursor-pointer gap-3 rounded-lg px-3 py-2.5';

const UserButton = async () => {
  const session = await getSession();

  if (!session) {
    return (
      <Button asChild>
        <Link href='/sign-in'>
          <UserIcon /> Sign In
        </Link>
      </Button>
    );
  }

  const { name, email, image, role } = session.user;
  const isAdmin = role === 'admin';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label='Account menu'
        className='rounded-full ring-offset-2 ring-offset-background transition hover:ring-2 hover:ring-brand-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue data-[state=open]:ring-2 data-[state=open]:ring-brand-blue'
      >
        <Avatar name={name} image={image} size={32} />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align='end'
        sideOffset={10}
        className='w-72 rounded-xl p-2 shadow-lg'
      >
        <DropdownMenuLabel className='flex items-center gap-3 px-3 py-2.5 font-normal'>
          <Avatar name={name} image={image} size={40} />
          <div className='min-w-0 flex-1'>
            <div className='flex items-center gap-2'>
              <p className='truncate text-sm font-bold'>{name}</p>
              {isAdmin && (
                <span className='shrink-0 rounded-full bg-brand-blue/10 px-2 py-0.5 text-[11px] font-bold text-brand-blue'>
                  Admin
                </span>
              )}
            </div>
            <p className='truncate text-xs text-muted-foreground'>{email}</p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className='my-2' />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild className={menuItemClass}>
            <Link href='/user/profile?tab=details'>
              <UserIcon />
              My profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className={menuItemClass}>
            <Link href='/user/profile?tab=orders'>
              <PackageIcon />
              My orders
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        {isAdmin && (
          <>
            <DropdownMenuSeparator className='my-2' />
            <DropdownMenuItem asChild className={menuItemClass}>
              <Link href='/admin/overview'>
                <LayoutDashboardIcon />
                Admin dashboard
              </Link>
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator className='my-2' />

        <form action={signOutUser}>
          <DropdownMenuItem
            asChild
            className={cn(
              menuItemClass,
              'w-full text-destructive focus:bg-destructive/10 focus:text-destructive'
            )}
          >
            <button type='submit'>
              <LogOutIcon />
              Sign out
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserButton;
