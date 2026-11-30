'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const ProductImages = ({
  images,
  name = 'Product image',
}: {
  images: string[];
  name?: string;
}) => {
  const [current, setCurrent] = useState(0);

  return (
    <div className='flex flex-col gap-5'>
      <div className='relative aspect-square w-full overflow-hidden rounded-[20px] border border-brand-line bg-white'>
        <Image
          src={images[current]}
          alt={name}
          fill
          priority
          sizes='(min-width: 1024px) 610px, 100vw'
          className='object-cover'
        />
        <Dialog>
          <DialogTrigger
            aria-label='View larger image'
            className='absolute right-5 top-5 rounded-md bg-white/80 p-1.5 text-brand-gray transition-colors hover:text-brand-blue'
          >
            <Maximize2 className='size-6' strokeWidth={1.5} />
          </DialogTrigger>
          <DialogContent className='max-w-3xl p-2'>
            <DialogTitle className='sr-only'>{name}</DialogTitle>
            <div className='relative aspect-square w-full'>
              <Image
                src={images[current]}
                alt={name}
                fill
                sizes='768px'
                className='rounded-lg object-contain'
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
      {images.length > 1 && (
        <div className='grid grid-cols-3 gap-5'>
          {images.map((image, index) => (
            <button
              key={image}
              type='button'
              aria-label={`Show image ${index + 1}`}
              aria-current={current === index}
              onClick={() => setCurrent(index)}
              className={cn(
                'relative aspect-[190/155] overflow-hidden rounded-[10px] border bg-white transition-colors',
                current === index
                  ? 'border-brand-blue'
                  : 'border-brand-line hover:border-brand-blue/60'
              )}
            >
              <Image
                src={image}
                alt=''
                fill
                sizes='200px'
                className='object-cover'
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductImages;
