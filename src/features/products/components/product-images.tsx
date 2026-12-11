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

// `action` (the watchlist heart) sits on the main image: top right on phones,
// under the zoom button from md up.
const ProductImages = ({
  images,
  name = 'Product image',
  action,
}: {
  images: string[];
  name?: string;
  action?: React.ReactNode;
}) => {
  const [current, setCurrent] = useState(0);
  const [slide, setSlide] = useState(0);

  return (
    <>
      {/* Phones: swipe between images (CSS scroll snap), dots show where
          you are */}
      <div className='relative md:hidden'>
        <div
          onScroll={(e) => {
            const el = e.currentTarget;
            setSlide(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className='flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl bg-muted [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        >
          {images.map((image, index) => (
            <div
              key={image}
              className='relative aspect-square w-full shrink-0 snap-center'
            >
              <Image
                src={image}
                alt={index === 0 ? name : `${name}, image ${index + 1}`}
                fill
                priority={index === 0}
                sizes='100vw'
                className='object-cover'
              />
            </div>
          ))}
        </div>
        {action && <div className='absolute right-3 top-3'>{action}</div>}
        {images.length > 1 && (
          <div
            aria-hidden
            className='pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5'
          >
            {images.map((image, index) => (
              <span
                key={image}
                className={cn(
                  'h-2 rounded-full transition-all',
                  slide === index ? 'w-5 bg-brand-teal' : 'w-2 bg-brand-ink/25'
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className='hidden flex-col gap-5 md:flex'>
        <div className='relative aspect-square w-full overflow-hidden rounded-[24px] bg-muted'>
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
              className='absolute right-5 top-5 flex size-9 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy transition-colors hover:border-brand-teal hover:text-brand-teal'
            >
              <Maximize2 className='size-4' strokeWidth={2} />
            </DialogTrigger>
            {action && (
              <div className='absolute right-5 top-16'>{action}</div>
            )}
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
          <div className='grid grid-cols-4 gap-3'>
            {images.map((image, index) => (
              <button
                key={image}
                type='button'
                aria-label={`Show image ${index + 1}`}
                aria-current={current === index}
                onClick={() => setCurrent(index)}
                className={cn(
                  'relative aspect-square overflow-hidden rounded-xl border-2 bg-muted transition-colors',
                  current === index
                    ? 'border-brand-teal'
                    : 'border-brand-line hover:border-brand-teal/60'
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
    </>
  );
};

export default ProductImages;
