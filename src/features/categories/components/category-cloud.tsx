import Image from 'next/image';
import { cn } from '@/lib/utils';

// Built-in cloud illustrations from the design, cycled across categories
// that have no uploaded icon
const FALLBACK_ART = [
  { src: '/images/home/cat-playsets.svg', width: 172, height: 130 },
  { src: '/images/home/cat-control.svg', width: 190, height: 145 },
  { src: '/images/home/cat-educational.svg', width: 190, height: 130 },
  { src: '/images/home/cat-eco.svg', width: 217, height: 145 },
  { src: '/images/home/cat-stuffed.svg', width: 172, height: 130 },
];

// A category's picture for "Shop by category": its uploaded icon centred on
// a cloud, or one of the built-in illustrations (picked by `index`).
const CategoryCloud = ({
  icon,
  index = 0,
  className,
}: {
  icon: string | null;
  index?: number;
  className?: string;
}) => {
  if (!icon) {
    const art = FALLBACK_ART[index % FALLBACK_ART.length];
    return (
      <Image
        src={art.src}
        alt=''
        width={art.width}
        height={art.height}
        className={cn('h-auto max-w-full', className)}
      />
    );
  }

  return (
    <div className={cn('relative w-[172px] max-w-full', className)}>
      <Image
        src='/images/home/cat-cloud.svg'
        alt=''
        width={172}
        height={130}
        className='h-auto w-full'
      />
      <div className='absolute inset-[18%_22%_14%_22%]'>
        <Image src={icon} alt='' fill sizes='96px' className='object-contain' />
      </div>
    </div>
  );
};

export default CategoryCloud;
