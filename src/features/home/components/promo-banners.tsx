import Image from 'next/image';
import Link from 'next/link';
import PillButton from '@/features/home/components/pill-button';

const PromoBanners = () => {
  return (
    <section className='wrapper grid grid-cols-1 gap-5 !py-0 lg:grid-cols-2'>
      {/* Banner 1: illustrated "Discover the Joy of Play" */}
      <Link
        href='/search'
        className='group relative flex h-[260px] items-center justify-center overflow-hidden md:h-[338px]'
      >
        <Image
          src='/images/home/banner-joy.jpg'
          alt=''
          fill
          sizes='(min-width: 1024px) 50vw, 100vw'
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />
        <div className='relative flex h-[150px] w-[280px] items-center justify-center md:h-[178px] md:w-[331px]'>
          <Image
            src='/images/home/banner-joy-cloud.svg'
            alt=''
            width={331}
            height={178}
            className='absolute inset-0 size-full'
          />
          <p className='relative w-[216px] text-center font-heading text-[30px] font-bold leading-[1.4] text-brand-teal md:text-4xl'>
            Discover the Joy of Play
          </p>
        </div>
      </Link>

      {/* Banner 2: Eco-friendly toys */}
      <div className='relative flex h-[260px] items-center overflow-hidden md:h-[338px]'>
        <Image
          src='/images/home/banner-eco.jpg'
          alt='Toddler stacking wooden blocks'
          fill
          sizes='(min-width: 1024px) 50vw, 100vw'
          className='object-cover object-[left_70%]'
        />
        <div className='relative ml-auto mr-4 flex w-[55%] flex-col gap-6 md:mr-8 md:w-[331px] md:gap-8'>
          <div className='flex flex-col gap-2'>
            <h3 className='font-heading text-2xl font-bold leading-[1.4] text-brand-teal md:text-[34px]'>
              Eco - Friendly Toys
            </h3>
            <p className='text-sm font-medium leading-[1.4] text-brand-slate md:text-base'>
              Natural, sustainable toys that are gentle on little hands and on
              the planet
            </p>
          </div>
          <PillButton href='/search' className='h-[43px] w-[138px] text-base'>
            Shop now
          </PillButton>
        </div>
      </div>
    </section>
  );
};

export default PromoBanners;
