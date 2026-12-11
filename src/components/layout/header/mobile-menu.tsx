'use client';

import { useState } from 'react';
import { MenuIcon } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { headerIconClass } from '@/components/layout/header/styles';

// The mobile / tablet menu: a slide-in sheet whose contents come from the
// (server) header. It closes as soon as the user picks a link or searches,
// so the new page shows straight away instead of behind the open menu.
const MobileMenu = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  // One handler for every link in the menu, including the category drawer
  // (React events bubble out of its portal). Don't check defaultPrevented:
  // next/link always prevents the default to navigate client-side.
  // Ctrl/Cmd/Shift-clicks open a new tab or window, so the menu stays open.
  const closeOnLinkClick = (event: React.MouseEvent<HTMLElement>) => {
    const link = (event.target as HTMLElement).closest('a[href]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      setOpen(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className={cn(headerIconClass, 'xl:hidden')}
        aria-label='Open menu'
      >
        <MenuIcon className='size-5' />
      </SheetTrigger>
      <SheetContent
        className={cn('outline-none', className)}
        // Radix would focus the search box first, which pops up the phone
        // keyboard. Focus the panel instead; Tab still reaches the search.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus({
            preventScroll: true,
          });
        }}
        onClick={closeOnLinkClick}
        onSubmit={() => setOpen(false)}
      >
        {children}
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
