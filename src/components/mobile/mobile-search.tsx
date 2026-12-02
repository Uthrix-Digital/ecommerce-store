'use client';

import { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import Search from '@/components/layout/header/search';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

// Phones only: a search icon in the app bar that drops a search field from
// the top. The field gets focus (and the keyboard) as soon as it opens.
const MobileSearch = () => {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className='inline-flex size-10 items-center justify-center rounded-full border-2 border-brand-line md:hidden'
        aria-label='Search products'
      >
        <SearchIcon className='size-5' />
      </SheetTrigger>
      <SheetContent
        side='top'
        className='pt-safe'
        onSubmit={() => setOpen(false)}
      >
        <div className='flex flex-col gap-4 pt-4'>
          <SheetTitle className='font-heading text-xl'>Search toys</SheetTitle>
          <SheetDescription className='sr-only'>
            Search the store by product name
          </SheetDescription>
          <Search />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileSearch;
