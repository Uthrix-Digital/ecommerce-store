import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import { businessConfig } from '@/config/business';
import { zonedToday } from '@/features/dashboard/period';
import { getBlogCategoriesInUse } from '@/features/blog/queries';
import { BLOG_SUGGESTED_CATEGORIES } from '@/features/blog/constants';
import BlogPostForm from '@/features/blog/components/admin/blog-post-form';

export const metadata: Metadata = {
  title: 'Add Blog Post',
};

const CreateBlogPostPage = async () => {
  await requireAdmin();

  const inUse = await getBlogCategoriesInUse();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Add blog post</h1>
      <BlogPostForm
        today={zonedToday(new Date(), businessConfig.timeZone)}
        categories={[...new Set([...inUse, ...BLOG_SUGGESTED_CATEGORIES])]}
      />
    </div>
  );
};

export default CreateBlogPostPage;
