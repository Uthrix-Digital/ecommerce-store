import Link from 'next/link';
import { categoryPath } from '@/lib/sitemap';
import { StoreCategory } from '@/features/categories/types';
import CategoryCloud from '@/features/categories/components/category-cloud';
import SectionHeading from '@/features/home/components/section-heading';

// "Shop by category", right under the hero. Categories, their order and
// icons are managed on /admin/categories. Phones scroll the row sideways.
const CategoryCollection = ({
  categories,
}: {
  categories: StoreCategory[];
}) => {
  if (categories.length === 0) return null;

  return (
    <section className='wrapper flex flex-col gap-8 !pb-6 !pt-14 md:gap-12 md:!pt-20'>
      <SectionHeading
        title='Shop by category'
        subtitle='Find the perfect toy for every age, stage and little personality.'
      />
      <ul className='-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:gap-x-8 md:gap-y-10 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden'>
        {categories.map((x, i) => (
          <li key={x.id} className='shrink-0 snap-start'>
            <Link
              href={categoryPath(x.slug)}
              className='group flex w-[124px] flex-col items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-[168px] md:gap-4'
            >
              <div className='flex h-[96px] items-end transition-transform duration-300 group-hover:-translate-y-1.5 md:h-[130px]'>
                <CategoryCloud icon={x.icon} index={i} />
              </div>
              <span className='text-center text-[15px] font-bold leading-tight text-brand-navy transition-colors group-hover:text-brand-teal md:text-base'>
                {x.name}
              </span>
              <span className='-mt-2 text-xs font-medium text-brand-gray'>
                {x.productCount} {x.productCount === 1 ? 'item' : 'items'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CategoryCollection;
