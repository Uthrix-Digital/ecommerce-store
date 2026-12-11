import Breadcrumbs from '@/components/shared/breadcrumbs';

// Shown at once when the footer's Blog link is clicked, while the posts load
const BlogLoading = () => (
  <>
    <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'News' }]} />
    <div
      className='wrapper grid grid-cols-1 gap-8 !pb-20 !pt-8 lg:grid-cols-[245px_minmax(0,1fr)] lg:gap-x-8'
      aria-busy='true'
      aria-label='Loading posts'
    >
      <div className='hidden flex-col gap-6 lg:flex'>
        <div className='h-10 animate-pulse rounded-[26px] bg-brand-line/60' />
        <div className='h-64 animate-pulse rounded-[10px] bg-brand-line/60' />
      </div>
      <div className='flex flex-col gap-6'>
        {[0, 1].map((i) => (
          <div
            key={i}
            className='flex flex-col gap-4 rounded-[10px] border border-brand-line p-3'
          >
            <div className='aspect-[594/320] animate-pulse rounded-[5px] bg-brand-line/60' />
            <div className='h-5 w-1/3 animate-pulse rounded bg-brand-line/60' />
            <div className='h-6 w-2/3 animate-pulse rounded bg-brand-line/60' />
          </div>
        ))}
      </div>
    </div>
  </>
);

export default BlogLoading;
