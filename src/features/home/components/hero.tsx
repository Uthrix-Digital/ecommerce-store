import Image from 'next/image';
import PillButton from '@/features/home/components/pill-button';

const Hero = () => {
  return (
    <section className='relative overflow-hidden bg-[#c9ced3]'>
      <div className='relative aspect-[4/3] w-full md:absolute md:inset-0 md:aspect-auto'>
        <Image
          src='/images/home/hero.jpg'
          alt='Smiling baby playing with a wooden activity board'
          fill
          priority
          sizes='100vw'
          className='object-cover object-[30%_center] md:object-[center_83%]'
        />
      </div>
      <div className='wrapper relative flex md:min-h-[560px] md:items-center md:justify-end lg:min-h-[810px]'>
        <div className='flex flex-col gap-8 py-8 md:w-1/2 md:max-w-[592px] md:gap-[68px] md:py-0'>
          <div className='flex flex-col gap-4'>
            <h1 className='font-display text-[44px] font-bold leading-none text-brand-teal [text-shadow:4px_0_0_#f4fffe] md:text-[52px] lg:text-[68px]'>
              Play, learn, &amp; grow!
            </h1>
            <p className='max-w-[545px] text-lg font-bold leading-[1.4] text-brand-slate md:text-xl'>
              Crafting smiles with every toy, made for learning, fun, and growth
            </p>
          </div>
          <PillButton href='/search' className='h-[56px] w-[180px] text-lg md:h-[65px] md:w-[200px] md:text-xl'>
            Shop now
          </PillButton>
        </div>
      </div>
    </section>
  );
};

export default Hero;
