import Image from 'next/image';
import { cn } from '@/lib/utils';

// Round profile picture (User.image, from Google) or the name's initial
const Avatar = ({
  name,
  image,
  size,
}: {
  name: string;
  image?: string | null;
  size: 32 | 40;
}) => {
  const sizeClass = size === 32 ? 'size-8 text-sm' : 'size-10 text-base';

  if (image) {
    return (
      <Image
        src={image}
        alt=''
        width={size}
        height={size}
        className={cn('shrink-0 rounded-full object-cover', sizeClass)}
      />
    );
  }

  return (
    <span
      aria-hidden='true'
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-brand-teal font-bold text-white',
        sizeClass
      )}
    >
      {name.charAt(0).toUpperCase() || 'U'}
    </span>
  );
};

export default Avatar;
