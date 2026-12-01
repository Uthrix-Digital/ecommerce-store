'use client';

import { SheetContent } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

// The mobile menu panel. Radix focuses the first focusable element when a
// sheet opens, which here is the search box: on phones that pops up the
// keyboard before the user has tapped anything. Focus the panel itself
// instead, so focus still moves into the menu (screen readers, keyboard Tab)
// without opening the keyboard.
const MobileMenuContent = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <SheetContent
      className={cn('outline-none', className)}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        (event.currentTarget as HTMLElement | null)?.focus({
          preventScroll: true,
        });
      }}
    >
      {children}
    </SheetContent>
  );
};

export default MobileMenuContent;
