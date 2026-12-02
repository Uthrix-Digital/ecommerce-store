import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import Toolbar from '@/components/layout/header/toolbar';
import Menu from '@/components/layout/header/menu';
import NavLinks from '@/components/layout/header/nav-links';
import CategoryDrawer from '@/components/layout/header/category-drawer';

const Header = () => {
  return (
    <>
      <Toolbar />
      {/* On phones the bar under the toolbar sticks to the top like an app
          bar (pt-safe clears the status bar in the installed app) */}
      <header className='sticky top-0 z-40 w-full bg-background pt-safe shadow-[0_1px_0_hsl(var(--border))] md:static md:pt-0 md:shadow-none'>
      <div className='wrapper flex-between gap-6 !py-2 lg:!py-3'>
        <Link href='/' className='shrink-0'>
          <Image
            src='/images/brand/logo.svg'
            alt={`${siteConfig.name} logo`}
            width={830}
            height={850}
            priority
            className='h-11 w-auto md:h-[76px]'
          />
        </Link>
        <div className='hidden items-center gap-6 xl:flex'>
          <Suspense>
            <NavLinks
              className='flex items-center gap-6'
              categories={
                <CategoryDrawer
                  trigger={
                    <button className='whitespace-nowrap py-2.5 text-base font-bold text-foreground transition-colors hover:text-brand-blue'>
                      Categories
                    </button>
                  }
                />
              }
            />
          </Suspense>
        </div>
        <Menu />
      </div>
      </header>
    </>
  );
};

export default Header;
