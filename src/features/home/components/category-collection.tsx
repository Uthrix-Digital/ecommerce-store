import Image from 'next/image';
import Link from 'next/link';
import SectionHeading from '@/features/home/components/section-heading';

// Cloud illustrations from the design, cycled across the store's categories
const CLOUDS = [
  { src: '/images/home/cat-playsets.svg', width: 172, height: 130 },
  { src: '/images/home/cat-control.svg', width: 190, height: 145 },
  { src: '/images/home/cat-educational.svg', width: 190, height: 130 },
  { src: '/images/home/cat-eco.svg', width: 217, height: 145 },
  { src: '/images/home/cat-stuffed.svg', width: 172, height: 130 },
];

const CategoryCollection = ({
  categories,
}: {
  categories: { category: string; _count: number }[];
}) => {
  if (categories.length === 0) return null;

  return (
    <section className='wrapper flex flex-col items-center gap-[60px] !pb-[50px] !pt-[80px]'>
      <SectionHeading title='Find the Perfect Toy' subtitle='Our Collections' />
      <div className='flex flex-wrap items-end justify-center gap-x-4 gap-y-10 md:gap-x-[38px]'>
        {categories.slice(0, 5).map((x, i) => {
          const cloud = CLOUDS[i % CLOUDS.length];
          return (
            <Link
              key={x.category}
              href={`/search?category=${encodeURIComponent(x.category)}`}
              className='group flex w-[150px] flex-col items-center gap-4 md:w-[197px] md:gap-6'
            >
              <div className='flex h-[110px] items-end md:h-[145px] transition-transform duration-300 group-hover:-translate-y-1.5'>
                <Image
                  src={cloud.src}
                  alt=''
                  width={cloud.width}
                  height={cloud.height}
                  className='h-auto max-w-full'
                />
              </div>
              <span className='text-center text-lg font-bold leading-tight text-foreground group-hover:text-brand-blue md:text-xl'>
                {x.category}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryCollection;
