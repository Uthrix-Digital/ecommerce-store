import Link from 'next/link';
import { X } from 'lucide-react';
import { Metadata } from 'next';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import Pagination from '@/components/shared/pagination';
import BlogCard from '@/features/blog/components/blog-card';
import BlogSidebar from '@/features/blog/components/blog-sidebar';
import { BLOG_PAGE_SIZE, getPosts } from '@/features/blog/posts';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Play ideas, toy tips and stories from our little explorers.',
  alternates: { canonical: '/blog' },
};

const BlogPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    tag?: string;
    page?: string;
  }>;
}) => {
  const { q, category, tag, page = '1' } = await props.searchParams;

  const posts = getPosts({ q, category, tag });
  const totalPages = Math.max(1, Math.ceil(posts.length / BLOG_PAGE_SIZE));
  const current = Math.min(Math.max(Number(page) || 1, 1), totalPages);
  const pagePosts = posts.slice(
    (current - 1) * BLOG_PAGE_SIZE,
    current * BLOG_PAGE_SIZE
  );

  const filter = q
    ? `Search: ${q}`
    : category
    ? category
    : tag
    ? `Tag: ${tag}`
    : null;

  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'News' }]} />
      {/* Mobile order: heading, posts, sidebar. Desktop: sidebar column on the left */}
      <div className='wrapper grid grid-cols-1 gap-8 !pb-20 !pt-8 lg:grid-cols-[245px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8'>
        <h1 className='section-title lg:col-start-1 lg:row-start-1'>
          Blog standard
        </h1>
        <div className='order-last lg:order-none lg:col-start-1 lg:row-start-2'>
          <BlogSidebar q={q} category={category} tag={tag} />
        </div>

        <section className='flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1'>
          {filter && (
            <div className='flex flex-wrap items-center gap-2'>
              <Link
                href='/blog'
                className='flex items-center gap-1 rounded-full bg-brand-pink px-3 py-1.5 text-sm font-semibold text-brand-ink2 hover:bg-brand-pink/70'
              >
                {filter}
                <X className='size-3.5' aria-label='Clear filter' />
              </Link>
              <span className='text-sm text-brand-gray'>
                {posts.length} {posts.length === 1 ? 'post' : 'posts'}
              </span>
            </div>
          )}

          {pagePosts.length === 0 ? (
            <div className='flex flex-col items-center gap-4 rounded-[20px] border border-dashed border-brand-line py-16 text-center'>
              <p className='font-heading text-2xl font-bold'>No posts found</p>
              <Link
                href='/blog'
                className='rounded-full bg-brand-yellow px-6 py-2.5 font-bold text-brand-ink'
              >
                See all posts
              </Link>
            </div>
          ) : (
            pagePosts.map((post, i) => (
              <BlogCard key={post.slug} post={post} priority={i === 0} />
            ))
          )}

          {totalPages > 1 && (
            <div className='flex justify-center pt-4'>
              <Pagination page={current} totalPages={totalPages} />
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default BlogPage;
