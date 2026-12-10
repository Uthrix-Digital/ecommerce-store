import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// A category's square photo tile with rounded corners ("Shop by category" on
// the home page, and the admin previews). Without an image it shows a plain
// placeholder.
const CategoryTile = ({
  image,
  sizes = '228px',
  className,
}: {
  image: string | null;
  sizes?: string;
  className?: string;
}) => (
  <div
    className={cn(
      'relative aspect-square w-full overflow-hidden rounded-2xl bg-muted shadow-sm',
      className
    )}
  >
    {image ? (
      <Image src={image} alt='' fill sizes={sizes} className='object-cover' />
    ) : (
      <div className='flex-center size-full text-muted-foreground'>
        <ImageIcon className='size-1/4' aria-hidden='true' />
      </div>
    )}
  </div>
);

export default CategoryTile;
