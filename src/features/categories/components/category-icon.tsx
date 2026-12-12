import Image from 'next/image';
import { cn } from '@/lib/utils';

// Soft backgrounds for categories that have no uploaded image yet
const PLACEHOLDER_TINTS = [
  'bg-[#FDE7E4] text-[#E07A6B]',
  'bg-[#E3F1FB] text-[#4A90C8]',
  'bg-[#E8F0FE] text-[#5B7FD6]',
  'bg-[#FCE4EC] text-[#D46A8C]',
  'bg-[#E3F4F8] text-[#3FA3B8]',
  'bg-[#FFF6CC] text-[#C9A227]',
];

// A category's picture for "Shop by category": the whole image the admin
// uploaded (background shape and illustration together), shown as is.
// Without one, a tinted circle with the category's first letter.
const CategoryIcon = ({
  icon,
  name,
  index = 0,
  sizes = '160px',
  className,
}: {
  icon: string | null;
  name: string;
  index?: number;
  sizes?: string;
  className?: string;
}) => (
  <div className={cn('relative aspect-square w-full', className)}>
    {icon ? (
      <Image
        src={icon}
        alt={`${name} category`}
        fill
        sizes={sizes}
        className='object-contain'
      />
    ) : (
      <div
        aria-hidden='true'
        className={cn(
          'flex-center absolute inset-[6%] rounded-full font-heading text-4xl font-bold',
          PLACEHOLDER_TINTS[index % PLACEHOLDER_TINTS.length]
        )}
      >
        {name.trim().charAt(0).toUpperCase()}
      </div>
    )}
  </div>
);

export default CategoryIcon;
