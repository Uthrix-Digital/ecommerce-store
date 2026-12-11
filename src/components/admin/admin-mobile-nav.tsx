'use client';

import { useState } from 'react';
import { MenuIcon } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import AdminNav from '@/components/admin/admin-nav';

// Below lg the sidebar is hidden; this sheet holds the same links
const AdminMobileNav = ({ brand }: { brand: React.ReactNode }) => {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className='inline-flex size-9 items-center justify-center rounded-lg border lg:hidden'
        aria-label='Open admin menu'
      >
        <MenuIcon className='size-5' />
      </SheetTrigger>
      <SheetContent side='left' className='flex w-64 flex-col gap-6 p-6'>
        <SheetTitle className='sr-only'>Admin menu</SheetTitle>
        <SheetDescription className='sr-only'>
          Admin navigation
        </SheetDescription>
        {/* Room for the sheet's close button */}
        <div className='pr-8'>{brand}</div>
        <AdminNav onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
};

export default AdminMobileNav;
