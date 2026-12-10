import Link from 'next/link';
import { categoryPath } from '@/lib/sitemap';
import { StoreCategory } from '@/features/categories/types';
import CategoryCloud from '@/features/categories/components/category-cloud';

// "Shop by category", right under the hero. Categories, their order and
// icons are managed on /admin/categories.
const CategoryCollection = ({
  categories,
}: {
  categories: StoreCategory[];
}) => {
  if (categories.length === 0) return null;

  return (
    <section className='wrapper flex flex-col items-center gap-8 !pb-4 !pt-10 md:gap-10 md:!pt-14'>
      <h2 className='section-title text-center'>Shop by category</h2>
      <div className='flex flex-wrap items-end justify-center gap-x-4 gap-y-10 md:gap-x-[38px]'>
        {categories.map((x, i) => (
          <Link
            key={x.id}
            href={categoryPath(x.slug)}
            className='group flex w-[150px] flex-col items-center gap-4 md:w-[197px] md:gap-6'
          >
            <div className='flex h-[110px] items-end transition-transform duration-300 group-hover:-translate-y-1.5 md:h-[145px]'>
              <CategoryCloud icon={x.icon} index={i} />
            </div>
            <span className='text-center text-lg font-bold leading-tight text-foreground group-hover:text-brand-blue md:text-xl'>
              {x.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategoryCollection;
