import Image from 'next/image';
import Link from 'next/link';
import { Search as SearchIcon } from 'lucide-react';
import SidebarCard from '@/features/products/components/shop/sidebar-card';
import PillButton from '@/features/home/components/pill-button';
import { getBlogSidebar } from '@/features/blog/queries';
import { cn } from '@/lib/utils';

// Server component: its data comes from the cached blog reads
const BlogSidebar = async ({
  q,
  category,
  tag,
}: {
  q?: string;
  category?: string;
  tag?: string;
}) => {
  const { recent, categories, tags } = await getBlogSidebar();

  return (
    <aside className='flex w-full shrink-0 flex-col gap-8 lg:w-[245px] lg:gap-6'>
      {/* Search */}
      <form action='/blog' method='GET'>
        <div className='relative flex h-10 items-center rounded-[26px] border-2 border-brand-line bg-white'>
          <input
            name='q'
            defaultValue={q}
            placeholder='Search'
            aria-label='Search the blog'
            className='h-full w-full rounded-[26px] bg-transparent pl-4 pr-11 text-sm font-semibold text-brand-ink placeholder:text-brand-gray focus:outline-none'
          />
          <button
            type='submit'
            aria-label='Search'
            className='absolute right-1 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-brand-blue text-white transition-opacity hover:opacity-90'
          >
            <SearchIcon className='size-3.5' strokeWidth={2.5} />
          </button>
        </div>
      </form>

      {categories.length > 0 && (
        <SidebarCard title='Categories'>
          <ul className='flex flex-col gap-5'>
            {categories.map((c) => {
              const active = category === c;
              return (
                <li key={c}>
                  <Link
                    href={
                      active
                        ? '/blog'
                        : `/blog?category=${encodeURIComponent(c)}`
                    }
                    className={cn(
                      'flex items-center gap-2 text-sm font-semibold hover:text-brand-blue',
                      active ? 'text-brand-blue' : 'text-[#171717]'
                    )}
                  >
                    <Image
                      src={
                        active
                          ? '/images/icons/plus-active.svg'
                          : '/images/icons/plus.svg'
                      }
                      alt=''
                      width={16}
                      height={16}
                    />
                    {c}
                  </Link>
                </li>
              );
            })}
          </ul>
        </SidebarCard>
      )}

      {recent.length > 0 && (
        <SidebarCard title='Recent Posts'>
          <ul className='flex flex-col gap-4'>
            {recent.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/blog/${p.slug}`}
                  className='group flex items-center gap-3'
                >
                  <div className='relative size-[66px] shrink-0 overflow-hidden rounded-md'>
                    <Image
                      src={p.image}
                      alt=''
                      fill
                      sizes='66px'
                      className='object-cover'
                    />
                  </div>
                  <span className='line-clamp-3 font-semibold leading-tight text-brand-ink group-hover:text-brand-blue'>
                    {p.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}

      {tags.length > 0 && (
        <SidebarCard title='Popular Tag'>
          <ul className='flex flex-wrap gap-2'>
            {tags.map((t) => {
              const active = tag === t;
              return (
                <li key={t}>
                  <Link
                    href={
                      active ? '/blog' : `/blog?tag=${encodeURIComponent(t)}`
                    }
                    className={cn(
                      'block rounded-md border px-3 py-1.5 text-xs transition-colors',
                      active
                        ? 'border-brand-blue bg-brand-blue text-white'
                        : 'border-brand-line text-brand-ink2 hover:border-brand-blue hover:text-brand-blue'
                    )}
                  >
                    {t}
                  </Link>
                </li>
              );
            })}
          </ul>
        </SidebarCard>
      )}

      {/* Promo banner */}
      <div className='relative flex min-h-[420px] flex-col items-center overflow-hidden rounded-[10px] bg-gradient-to-b from-[#f6a6c1] to-[#f9c6d6] px-5 pt-14 text-center'>
        <p className='font-heading text-2xl font-bold leading-[1.3] text-brand-teal'>
          Dream Toys at Delightful Prices!
        </p>
        <p className='mt-3 text-sm font-medium text-brand-teal'>
          New arrivals every week for little explorers
        </p>
        <PillButton href='/search' className='mt-6 h-10 w-[150px] text-sm'>
          Shop now
        </PillButton>
        <Image
          src='/images/home/cat-stuffed.svg'
          alt=''
          width={172}
          height={130}
          className='mt-auto translate-y-4'
        />
      </div>
    </aside>
  );
};

export default BlogSidebar;
