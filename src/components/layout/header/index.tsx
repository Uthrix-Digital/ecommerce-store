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
    <header className='w-full bg-background'>
      <Toolbar />
      <div className='wrapper flex-between gap-6 !py-2 lg:!py-3'>
        <Link href='/' className='shrink-0'>
          <Image
            src='/images/brand/logo.svg'
            alt={`${siteConfig.name} logo`}
            width={830}
            height={850}
            priority
            className='h-[60px] w-auto md:h-[76px]'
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
  );
};

export default Header;
