import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DeleteDialog from '@/components/shared/delete-dialog';
import Pagination from '@/components/shared/pagination';
import { requireAdmin } from '@/lib/auth/guards';
import { cn, formatDateTime } from '@/lib/utils';
import { getAllReviewsForAdmin } from '@/features/reviews/queries';
import { deleteReview } from '@/features/reviews/actions';
import {
  AdminReviewFilter,
  HOME_REVIEWS_LIMIT,
} from '@/features/reviews/constants';
import Rating from '@/features/products/components/rating';
import ReviewFeaturedToggle from '@/features/reviews/components/admin/review-featured-toggle';

export const metadata: Metadata = {
  title: 'Reviews',
};

const AdminReviewsPage = async (props: {
  searchParams: Promise<{ page?: string; query?: string; show?: string }>;
}) => {
  await requireAdmin();

  const {
    page = '1',
    query: searchText,
    show: showParam,
  } = await props.searchParams;
  const show: AdminReviewFilter = showParam === 'featured' ? 'featured' : 'all';

  const reviews = await getAllReviewsForAdmin({
    page: Number(page) || 1,
    query: searchText,
    show,
  });

  // Tabs keep the search text and go back to page 1
  const tabHref = (tab: AdminReviewFilter) => {
    const params = new URLSearchParams();
    if (searchText) params.set('query', searchText);
    if (tab === 'featured') params.set('show', 'featured');
    const qs = params.toString();
    return qs ? `/admin/reviews?${qs}` : '/admin/reviews';
  };

  const tabs: { label: string; value: AdminReviewFilter }[] = [
    { label: 'All reviews', value: 'all' },
    { label: `On home page (${reviews.featuredCount})`, value: 'featured' },
  ];

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-3'>
        <div>
          <h1 className='h2-bold'>Reviews</h1>
          <p className='text-sm text-muted-foreground'>
            {reviews.featuredCount === 0
              ? 'No reviews picked: the home page hides its testimonials section.'
              : `The home page carousel shows up to ${HOME_REVIEWS_LIMIT} picked reviews, lowest position first.`}
          </p>
        </div>
        {searchText && (
          <div>
            Filtered by <i>&quot;{searchText}&quot;</i>{' '}
            <Link
              href={
                show === 'featured' ? tabHref('featured') : '/admin/reviews'
              }
            >
              <Button variant='outline' size='sm'>
                Remove Filter
              </Button>
            </Link>
          </div>
        )}
      </div>

      <nav aria-label='Filter reviews' className='flex flex-wrap gap-2'>
        {tabs.map((tab) => {
          const active = tab.value === show;
          return (
            <Link
              key={tab.value}
              href={tabHref(tab.value)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                active
                  ? 'border-brand-teal bg-brand-teal text-white'
                  : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {reviews.data.length === 0 ? (
        <p className='py-8 text-center text-muted-foreground'>
          {show === 'featured'
            ? 'No reviews are on the home page yet. Pick some from All reviews.'
            : 'No reviews found.'}
        </p>
      ) : (
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>REVIEW</TableHead>
                <TableHead>PRODUCT</TableHead>
                <TableHead>CUSTOMER</TableHead>
                <TableHead>DATE</TableHead>
                <TableHead>HOME PAGE</TableHead>
                <TableHead className='w-[280px]'>ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reviews.data.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className='min-w-[260px] max-w-[360px]'>
                    <Rating value={review.rating} />
                    <p className='mt-1 font-medium'>{review.title}</p>
                    <p className='line-clamp-2 text-sm text-muted-foreground'>
                      {review.featuredQuote || review.description}
                    </p>
                  </TableCell>
                  <TableCell className='max-w-[200px]'>
                    <Link
                      href={`/product/${review.product.slug}`}
                      target='_blank'
                      className='hover:underline'
                    >
                      {review.product.name}
                    </Link>
                  </TableCell>
                  <TableCell>{review.user.name}</TableCell>
                  <TableCell className='whitespace-nowrap'>
                    {formatDateTime(review.createdAt).dateOnly}
                  </TableCell>
                  <TableCell>
                    {review.isFeatured ? (
                      <Badge>Position {review.featuredPosition}</Badge>
                    ) : (
                      <Badge variant='secondary'>Hidden</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className='flex flex-wrap gap-1'>
                      <Button
                        render={<Link href={`/admin/reviews/${review.id}`} />}
                        nativeButton={false}
                        variant='outline'
                        size='sm'
                      >
                        Edit
                      </Button>
                      <ReviewFeaturedToggle
                        id={review.id}
                        isFeatured={review.isFeatured}
                      />
                      <DeleteDialog id={review.id} action={deleteReview} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {reviews.totalPages > 1 && (
            <Pagination
              page={Number(page) || 1}
              totalPages={reviews.totalPages}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default AdminReviewsPage;
