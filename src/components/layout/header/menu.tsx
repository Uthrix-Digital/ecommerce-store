import { Suspense } from 'react';
import Link from 'next/link';
import { MenuIcon } from 'lucide-react';
import ModeToggle from '@/components/layout/header/mode-toggle';
import CartLink from '@/components/layout/header/cart-link';
import Search from '@/components/layout/header/search';
import NavLinks from '@/components/layout/header/nav-links';
import CategoryDrawer from '@/components/layout/header/category-drawer';
import MobileMenuContent from '@/components/layout/header/mobile-menu-content';
import {
  Sheet,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import UserButton from '@/features/auth/components/user-button';
import { getSession } from '@/lib/auth/guards';

const Menu = async () => {
  const session = await getSession();

  return (
    <div className='flex items-center gap-2 md:gap-4'>
      <Search className='hidden w-[260px] xl:block xl:w-[295px]' />
      <div className='hidden md:block'>
        <ModeToggle />
      </div>
      <CartLink />
      {session && <UserButton />}

      {/* Mobile / tablet menu */}
      <Sheet>
        <SheetTrigger
          className='inline-flex size-10 items-center justify-center rounded-full border-2 border-brand-line xl:hidden'
          aria-label='Open menu'
        >
          <MenuIcon className='size-5' />
        </SheetTrigger>
        <MobileMenuContent className='flex flex-col gap-6'>
          <SheetTitle className='font-heading text-2xl'>Menu</SheetTitle>
          <SheetDescription className='sr-only'>
            Site navigation
          </SheetDescription>
          <Search />
          <Suspense>
            <NavLinks className='flex flex-col gap-1' />
          </Suspense>
          <CategoryDrawer
            trigger={
              <button className='text-left text-base font-bold hover:text-brand-blue'>
                Categories
              </button>
            }
          />
          <div className='mt-auto flex items-center justify-between'>
            <ModeToggle />
            {!session && (
              <div className='flex gap-4 font-bold'>
                <Link href='/sign-in'>Login</Link>
                <Link href='/sign-up'>Register</Link>
              </div>
            )}
          </div>
        </MobileMenuContent>
      </Sheet>
    </div>
  );
};

export default Menu;
