import Link from 'next/link';
import { categoryPath } from '@/lib/sitemap';
import { StoreCategory } from '@/features/categories/types';
import CategoryTile from '@/features/categories/components/category-tile';

// "Shop by category", right under the hero: a row of rounded square photo
// tiles. Categories, their order and images are managed on
// /admin/categories; a category without an image shows its newest product's
// photo. Phones scroll the row sideways.
const CategoryCollection = ({
  categories,
}: {
  categories: StoreCategory[];
}) => {
  if (categories.length === 0) return null;

  return (
    <section className='wrapper flex flex-col items-center gap-8 !pb-4 !pt-10 md:gap-10 md:!pt-14'>
      <h2 className='section-title text-center'>Shop by category</h2>
      <ul className='-mx-5 flex w-[calc(100%+2.5rem)] snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:gap-5 md:w-full md:flex-wrap md:justify-center md:overflow-visible md:px-0'>
        {categories.map((x) => (
          <li key={x.id} className='w-[112px] shrink-0 snap-start md:w-[150px]'>
            <Link
              href={categoryPath(x.slug)}
              className='group flex flex-col items-center gap-2'
            >
              <CategoryTile
                image={x.icon ?? x.fallbackImage}
                sizes='(min-width: 768px) 150px, 112px'
                className='transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:shadow-md'
              />
              <span className='text-center text-sm font-bold leading-tight text-foreground group-hover:text-brand-blue md:text-base'>
                {x.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CategoryCollection;
