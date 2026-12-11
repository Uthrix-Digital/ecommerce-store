import Breadcrumbs, { type Crumb } from '@/components/shared/breadcrumbs';
import { Ring, Sparkle } from '@/components/shared/decorations';
import { cn } from '@/lib/utils';

// Title band at the top of inner pages: the page's h1 and its breadcrumb
// trail on a soft teal background with a few playful shapes. Pass
// `as='p'` when the page already has its own h1 (e.g. a product name).
const PageBanner = ({
  title,
  crumbs,
  as: Heading = 'h1',
  className,
}: {
  title: string;
  crumbs: Crumb[];
  as?: 'h1' | 'p';
  className?: string;
}) => {
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden bg-brand-teal-soft',
        className
      )}
    >
      <div
        aria-hidden='true'
        className='absolute -right-20 -top-28 -z-10 size-72 rounded-full bg-brand-teal-bright/15 md:size-96'
      />
      <div
        aria-hidden='true'
        className='absolute -bottom-24 right-[22%] -z-10 hidden size-48 rounded-full bg-brand-yellow/20 md:block'
      />
      <Sparkle className='right-[12%] top-[28%] hidden size-5 text-brand-orange md:block' />
      <Sparkle className='right-[30%] top-[22%] hidden size-3 text-brand-teal-bright md:block' />
      <Ring className='bottom-[22%] right-[40%] hidden size-4 text-brand-rose/70 md:block' />
      <div className='wrapper flex flex-col gap-2 !py-8 md:gap-3 md:!py-14'>
        <Heading className='line-clamp-2 text-[28px] font-bold leading-tight tracking-tight text-brand-navy md:text-[40px]'>
          {title}
        </Heading>
        <Breadcrumbs items={crumbs} className='mx-0 max-w-none !p-0' />
      </div>
    </section>
  );
};

export default PageBanner;
