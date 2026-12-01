import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

// Logo + "Admin" label at the top of the sidebar and the mobile sheet
const AdminBrand = () => (
  <Link href='/admin/overview' className='flex items-center gap-3 px-3'>
    <Image src='/images/logo.svg' height={36} width={36} alt='' />
    <span className='flex flex-col leading-tight'>
      <span className='text-sm font-bold'>{siteConfig.name}</span>
      <span className='text-xs text-muted-foreground'>Admin</span>
    </span>
  </Link>
);

export default AdminBrand;
