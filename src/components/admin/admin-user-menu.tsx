import Link from 'next/link';
import { LogOutIcon, StoreIcon } from 'lucide-react';
import { getSession } from '@/lib/auth/guards';
import { signOutUser } from '@/features/auth/actions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Avatar from '@/components/shared/avatar';
import { cn } from '@/lib/utils';

const itemClass = 'cursor-pointer gap-3 rounded-lg px-3 py-2.5';

// Account menu for the admin top bar: no storefront links besides "View store"
const AdminUserMenu = async () => {
  const session = await getSession();
  if (!session) return null;

  const { name, email, image } = session.user;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label='Account menu'
        className='rounded-full ring-offset-2 ring-offset-background transition hover:ring-2 hover:ring-brand-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal data-[state=open]:ring-2 data-[state=open]:ring-brand-teal'
      >
        <Avatar name={name} image={image} size={32} />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align='end'
        sideOffset={10}
        className='w-64 rounded-xl p-2 shadow-lg'
      >
        <DropdownMenuLabel className='px-3 py-2 font-normal'>
          <p className='truncate text-sm font-bold'>{name}</p>
          <p className='truncate text-xs text-muted-foreground'>{email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className='my-2' />
        <DropdownMenuItem asChild className={itemClass}>
          <Link href='/'>
            <StoreIcon />
            View store
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className='my-2' />
        <form action={signOutUser}>
          <DropdownMenuItem
            asChild
            className={cn(
              itemClass,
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

export default AdminUserMenu;
