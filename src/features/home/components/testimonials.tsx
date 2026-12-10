'use client';

import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import SectionHeading from '@/features/home/components/section-heading';
import Rating from '@/features/products/components/rating';
import { nameInitial } from '@/features/reviews/display';
import { FeaturedReview } from '@/features/reviews/types';
import { useState } from 'react';

type Doodle = { src: string; w: number; h: number; className: string };

// Decorations from the design, cycled across the cards
const DOODLE_SETS: Doodle[][] = [
  [
    { src: '/images/home/doodle-hearts.svg', w: 48, h: 40, className: 'right-[86px] top-4' },
    { src: '/images/home/doodle-spark-a.svg', w: 22, h: 28, className: 'right-6 top-[113px]' },
    { src: '/images/home/doodle-spark-b.svg', w: 16, h: 20, className: 'right-3 top-[146px]' },
    { src: '/images/home/doodle-lines.svg', w: 31, h: 41, className: 'left-0 bottom-6 rotate-[20deg]' },
    { src: '/images/home/doodle-strokes.svg', w: 44, h: 35, className: 'right-12 bottom-2 -rotate-[32deg]' },
  ],
  [
    { src: '/images/home/doodle-star-a.svg', w: 25, h: 32, className: 'left-[248px] top-4 -rotate-[36deg]' },
    { src: '/images/home/doodle-star-b.svg', w: 18, h: 23, className: 'left-[284px] top-8 -rotate-[36deg]' },
    { src: '/images/home/doodle-hearts-2.svg', w: 64, h: 54, className: 'right-3 bottom-1' },
    { src: '/images/home/doodle-lines-2.svg', w: 31, h: 41, className: 'left-4 bottom-0 rotate-[20deg]' },
  ],
  [
    { src: '/images/home/doodle-hearts-3.svg', w: 44, h: 37, className: 'right-[70px] top-2.5' },
    { src: '/images/home/doodle-spark-a.svg', w: 22, h: 28, className: 'right-4 bottom-10' },
    { src: '/images/home/doodle-spark-b.svg', w: 16, h: 20, className: 'right-11 bottom-4' },
    { src: '/images/home/doodle-lines.svg', w: 31, h: 41, className: 'left-0 bottom-6 rotate-[20deg]' },
  ],
];

// Customer reviews an admin picked in /admin/reviews. With none picked the
// section is left out.
const Testimonials = ({ reviews }: { reviews: FeaturedReview[] }) => {
  const [api, setApi] = useState<CarouselApi>();

  if (reviews.length === 0) return null;

  // Looping needs more cards than fit on screen (3 on desktop)
  const loop = reviews.length > 3;

  return (
    <section className='wrapper flex flex-col gap-[60px] !py-[50px]'>
      <SectionHeading
        title='Hear from Other Happy Parents'
        subtitle='Customer testimonials'
      />
      <div className='relative px-2 md:px-0'>
        <Carousel setApi={setApi} opts={{ loop, align: 'start' }}>
          <CarouselContent className='-ml-5'>
            {reviews.map((review, i) => (
              <CarouselItem
                key={review.id}
                className='pl-5 md:basis-1/2 lg:basis-1/3'
              >
                <figure className='relative h-[216px] overflow-hidden rounded-[10px] bg-brand-blush px-[45px] pt-[37px]'>
                  {DOODLE_SETS[i % DOODLE_SETS.length].map((d) => (
                    <Image
                      key={d.src + d.className}
                      src={d.src}
                      alt=''
                      width={d.w}
                      height={d.h}
                      className={`pointer-events-none absolute ${d.className}`}
                    />
                  ))}
                  <Image
                    src='/images/icons/quote.svg'
                    alt=''
                    width={31}
                    height={27}
                    className='absolute right-[17px] top-2.5'
                  />
                  <div className='relative flex flex-col gap-5'>
                    <div>
                      <Rating value={review.rating} />
                      <span className='sr-only'>
                        {review.rating} out of 5 stars
                      </span>
                    </div>
                    <blockquote className='line-clamp-3 min-h-[63px] text-base leading-[1.3] text-brand-body'>
                      {review.quote}
                    </blockquote>
                    <figcaption className='flex items-center gap-2'>
                      {review.avatar ? (
                        <Image
                          src={review.avatar}
                          alt=''
                          width={40}
                          height={40}
                          className='size-10 rounded-full object-cover'
                        />
                      ) : (
                        <span
                          aria-hidden='true'
                          className='flex-center size-10 rounded-full bg-white font-bold text-brand-body'
                        >
                          {nameInitial(review.name)}
                        </span>
                      )}
                      <span className='font-bold leading-[1.2] text-brand-body'>
                        {review.name}
                      </span>
                    </figcaption>
                  </div>
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        {reviews.length > 1 && (
          <>
            <button
              onClick={() => api?.scrollPrev()}
              aria-label='Previous testimonial'
              className='absolute -left-4 top-1/2 -translate-y-1/2 rounded-full bg-white md:-left-[25px]'
            >
              <Image
                src='/images/icons/arrow-prev.svg'
                alt=''
                width={50}
                height={50}
              />
            </button>
            <button
              onClick={() => api?.scrollNext()}
              aria-label='Next testimonial'
              className='absolute -right-4 top-1/2 -translate-y-1/2 rounded-full bg-white md:-right-[25px]'
            >
              <Image
                src='/images/icons/arrow-next.svg'
                alt=''
                width={50}
                height={50}
              />
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
