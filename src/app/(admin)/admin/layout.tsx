import { siteConfig } from '@/config/site';
import Image from 'next/image';
import Link from 'next/link';
import Menu from '@/components/layout/header/menu';
import MainNav from './main-nav';
import AdminSearch from '@/components/layout/admin-search';
import { requireAdmin } from '@/lib/auth/guards';

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Backstop only: layouts don't re-run on client navigation, so every admin
  // page and action still calls requireAdmin() itself.
  await requireAdmin();

  return (
    <>
      <div className='flex flex-col'>
        <div className='border-b container mx-auto'>
          <div className='flex items-center h-16 px-4'>
            <Link href='/' className='w-22'>
              <Image
                src='/images/logo.svg'
                height={48}
                width={48}
                alt={siteConfig.name}
              />
            </Link>
            <MainNav className='mx-6' />
            <div className='ml-auto items-center flex space-x-4'>
              <AdminSearch />
              <Menu />
            </div>
          </div>
        </div>

        <div className='flex-1 space-y-4 p-8 pt-6 container mx-auto'>
          {children}
        </div>
      </div>
    </>
  );
}
