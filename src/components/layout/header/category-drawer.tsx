import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { getAllCategories } from '@/features/products/queries';
import { MenuIcon, XIcon } from 'lucide-react';
import Link from 'next/link';

const CategoryDrawer = async ({ trigger }: { trigger?: React.ReactNode }) => {
  const categories = await getAllCategories();

  return (
    <Drawer direction='left'>
      <DrawerTrigger asChild>
        {trigger ?? (
          <Button variant='outline'>
            <MenuIcon />
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent className='h-full max-w-sm'>
        {/* Same close button as the mobile menu sheet, so the drawer can be
            dismissed without picking a category */}
        <DrawerClose className='absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'>
          <XIcon className='size-4' />
          <span className='sr-only'>Close</span>
        </DrawerClose>
        <DrawerHeader className='px-6 pt-10'>
          <DrawerTitle className='font-heading text-2xl'>
            Shop by category
          </DrawerTitle>
          <div className='space-y-1 mt-4'>
            {categories.map((x) => (
              <Button
                variant='ghost'
                className='w-full justify-start'
                key={x.category}
                asChild
              >
                <DrawerClose asChild>
                  <Link href={`/search?category=${x.category}`}>
                    {x.category} ({x._count})
                  </Link>
                </DrawerClose>
              </Button>
            ))}
          </div>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  );
};

export default CategoryDrawer;
