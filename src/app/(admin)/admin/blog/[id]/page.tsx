import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { businessConfig } from '@/config/business';
import { zonedToday } from '@/features/dashboard/period';
import {
  getBlogCategoriesInUse,
  getBlogPostById,
} from '@/features/blog/queries';
import { BLOG_SUGGESTED_CATEGORIES } from '@/features/blog/constants';
import BlogPostForm from '@/features/blog/components/admin/blog-post-form';

export const metadata: Metadata = {
  title: 'Edit Blog Post',
};

const EditBlogPostPage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;
  const [post, inUse] = await Promise.all([
    getBlogPostById(id),
    getBlogCategoriesInUse(),
  ]);
  if (!post) return notFound();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit blog post</h1>
      <BlogPostForm
        post={post}
        today={zonedToday(new Date(), businessConfig.timeZone)}
        categories={[...new Set([...inUse, ...BLOG_SUGGESTED_CATEGORIES])]}
      />
    </div>
  );
};

export default EditBlogPostPage;
