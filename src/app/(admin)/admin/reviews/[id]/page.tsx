import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { formatDateTime } from '@/lib/utils';
import { getReviewForAdmin } from '@/features/reviews/queries';
import { publicReviewerName } from '@/features/reviews/display';
import Rating from '@/features/products/components/rating';
import ReviewEditForm from '@/features/reviews/components/admin/review-edit-form';

export const metadata: Metadata = {
  title: 'Edit review',
};

const AdminReviewEditPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  await requireAdmin();

  const { id } = await props.params;
  const review = await getReviewForAdmin(id);
  if (!review) notFound();

  return (
    <div className='mx-auto max-w-2xl space-y-8'>
      <div className='space-y-1'>
        <h1 className='h2-bold'>Edit review</h1>
        <p className='text-sm text-muted-foreground'>
          <Link href='/admin/reviews' className='hover:underline'>
            ← All reviews
          </Link>
        </p>
      </div>

      <dl className='grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-sm'>
        <dt className='text-muted-foreground'>Product</dt>
        <dd>
          <Link
            href={`/product/${review.product.slug}`}
            target='_blank'
            className='font-semibold text-primary hover:underline'
          >
            {review.product.name}
          </Link>
        </dd>
        <dt className='text-muted-foreground'>Customer</dt>
        <dd>
          {review.user.name} ({review.user.email})
        </dd>
        <dt className='text-muted-foreground'>Rating</dt>
        <dd>
          <Rating value={review.rating} caption={`${review.rating} / 5`} />
        </dd>
        <dt className='text-muted-foreground'>Written</dt>
        <dd>{formatDateTime(review.createdAt).dateTime}</dd>
      </dl>

      <ReviewEditForm
        review={{
          id: review.id,
          title: review.title,
          description: review.description,
          isFeatured: review.isFeatured,
          featuredPosition: review.featuredPosition,
          featuredQuote: review.featuredQuote,
          displayName: review.displayName,
        }}
        defaultName={publicReviewerName(review.user.name)}
      />
    </div>
  );
};

export default AdminReviewEditPage;
