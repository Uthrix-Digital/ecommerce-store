'use client';

import Image from 'next/image';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// An uploaded image in a banner form, with a button to remove it. Removing
// only changes the form: the stored file is deleted when the form is saved,
// if nothing else uses it (features/banners/service.ts).
const ImagePreview = ({
  src,
  label,
  className,
  onRemove,
}: {
  src: string;
  label: string;
  className: string;
  onRemove: () => void;
}) => (
  <div
    className={cn(
      'relative w-full overflow-hidden rounded-md border',
      className
    )}
  >
    <Image src={src} alt={label} fill sizes='768px' className='object-cover' />
    <button
      type='button'
      aria-label={`Remove ${label}`}
      title={`Remove ${label}`}
      onClick={onRemove}
      className='flex-center absolute right-2 top-2 size-7 rounded-full bg-destructive text-destructive-foreground shadow hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
    >
      <X className='size-4' />
    </button>
  </div>
);

export const px = ({ width, height }: { width: number; height: number }) =>
  `${width} × ${height} px`;

export default ImagePreview;
