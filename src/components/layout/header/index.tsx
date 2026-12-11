import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDownIcon } from 'lucide-react';
import { siteConfig } from '@/config/site';
import Toolbar from '@/components/layout/header/toolbar';
import Menu from '@/components/layout/header/menu';
import NavLinks from '@/components/layout/header/nav-links';
import { navLinkClass } from '@/components/layout/header/styles';
import CategoryDrawer from '@/components/layout/header/category-drawer';

const Header = () => {
  return (
    <>
      <Toolbar />
      {/* On phones the bar under the toolbar sticks to the top like an app
          bar (pt-safe clears the status bar in the installed app) */}
      <header className='sticky top-0 z-40 w-full border-b border-brand-line bg-white/95 pt-safe backdrop-blur supports-[backdrop-filter]:bg-white/85 md:static md:bg-white md:backdrop-blur-none'>
        <div className='wrapper flex-between gap-6 !py-3 lg:!py-4'>
          <Link href='/' className='shrink-0' aria-label={`${siteConfig.name} home`}>
            <Image
              src='/images/brand/logo.svg'
              alt={`${siteConfig.name} logo`}
              width={792}
              height={201}
              priority
              className='h-9 w-auto md:h-11 lg:h-12'
            />
          </Link>
          <div className='hidden items-center xl:flex'>
            <Suspense>
              <NavLinks
                className='flex items-center gap-7'
                categories={
                  <CategoryDrawer
                    trigger={
                      <button className={`${navLinkClass} flex items-center gap-1`}>
                        Categories
                        <ChevronDownIcon
                          className='size-4'
                          aria-hidden='true'
                        />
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
