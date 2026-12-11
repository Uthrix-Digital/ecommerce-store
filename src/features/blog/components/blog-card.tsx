import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import { formatPostDate } from '@/features/blog/content';
import { BlogPostSummary } from '@/features/blog/types';

const BlogCard = ({
  post,
  priority,
}: {
  post: BlogPostSummary;
  priority?: boolean;
}) => {
  return (
    <article className='group flex flex-col gap-4 rounded-[10px] border border-brand-line p-3 md:gap-5 md:p-[10px] md:pb-6'>
      <Link
        href={`/blog/${post.slug}`}
        className='relative block aspect-[594/320] overflow-hidden rounded-[5px]'
      >
        <Image
          src={post.image}
          alt={post.title}
          fill
          priority={priority}
          sizes='(min-width: 1024px) 594px, 100vw'
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />
      </Link>
      <div className='flex flex-col gap-3 px-1'>
        <time
          dateTime={post.date}
          className='flex w-fit items-center gap-2 rounded-md border border-brand-line px-2.5 py-1.5 text-xs text-brand-ink2'
        >
          <CalendarDays className='size-4 text-brand-blue' />
          {formatPostDate(post.date)}
        </time>
        <Link href={`/blog/${post.slug}`}>
          <h2 className='text-lg font-medium leading-[1.3] text-brand-ink group-hover:text-brand-blue'>
            {post.title}
          </h2>
        </Link>
        <p className='text-sm leading-[1.4] text-brand-ink2'>{post.excerpt}</p>
      </div>
    </article>
  );
};

export default BlogCard;
