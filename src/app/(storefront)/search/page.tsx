import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';
import ProductCard from '@/features/products/components/product-card';
import Rating from '@/features/products/components/rating';
import SidebarCard from '@/features/products/components/shop/sidebar-card';
import PriceFilter from '@/features/products/components/shop/price-filter';
import SortSelect from '@/features/products/components/shop/sort-select';
import PopularProducts from '@/features/products/components/shop/popular-products';
import ProductListItem from '@/features/products/components/shop/product-list-item';
import Breadcrumbs, { Crumb } from '@/components/shared/breadcrumbs';
import Pagination from '@/components/shared/pagination';
import { getAllProducts, getAllCategories } from '@/features/products/queries';
import { getMyCart } from '@/features/cart/queries';
import { Product } from '@/features/products/types';
import { convertToPlainObject, cn, formatCurrency } from '@/lib/utils';

const ratings = [4, 3, 2, 1];

export async function generateMetadata(props: {
  searchParams: Promise<{
    q: string;
    category: string;
    price: string;
    rating: string;
  }>;
}) {
  const {
    q = 'all',
    category = 'all',
    price = 'all',
    rating = 'all',
  } = await props.searchParams;

  const isQuerySet = q && q !== 'all' && q.trim() !== '';
  const isCategorySet =
    category && category !== 'all' && category.trim() !== '';
  const isPriceSet = price && price !== 'all' && price.trim() !== '';
  const isRatingSet = rating && rating !== 'all' && rating.trim() !== '';

  if (isQuerySet || isCategorySet || isPriceSet || isRatingSet) {
    return {
      title: `
      Search ${isQuerySet ? q : ''}
      ${isCategorySet ? `: Category ${category}` : ''}
      ${isPriceSet ? `: Price ${price}` : ''}
      ${isRatingSet ? `: Rating ${rating}` : ''}`,
    };
  } else {
    return {
      title: 'Search Products',
    };
  }
}

const getCartSafe = async () => {
  try {
    return await getMyCart();
  } catch {
    return undefined; // no cart cookie yet
  }
};

const SearchPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    price?: string;
    rating?: string;
    sort?: string;
    page?: string;
    view?: string;
  }>;
}) => {
  const {
    q = 'all',
    category = 'all',
    price = 'all',
    rating = 'all',
    sort = 'newest',
    page = '1',
    view = 'grid',
  } = await props.searchParams;
  const isList = view === 'list';

  // Construct filter url
  const getFilterUrl = ({
    c,
    p,
    s,
    r,
    pg,
    v,
    query,
  }: {
    c?: string;
    p?: string;
    s?: string;
    r?: string;
    pg?: string;
    v?: string;
    query?: string;
  }) => {
    const params = { q, category, price, rating, sort, page, view };

    if (c) params.category = c;
    if (p) params.price = p;
    if (s) params.sort = s;
    if (r) params.rating = r;
    if (pg) params.page = pg;
    if (v) params.view = v;
    if (query) params.q = query;
    // Changing a filter starts again from the first page
    if (c || p || r || query) params.page = '1';

    return `/search?${new URLSearchParams(params).toString()}`;
  };

  const [products, categories, popular, cart] = await Promise.all([
    getAllProducts({
      query: q,
      category,
      price,
      rating,
      sort,
      page: Number(page),
    }),
    getAllCategories(),
    getAllProducts({ query: 'all', page: 1, limit: 3, sort: 'rating' }),
    isList ? getCartSafe() : Promise.resolve(undefined),
  ]);

  const items = convertToPlainObject(products.data) as Product[];
  const popularItems = convertToPlainObject(popular.data) as Product[];

  const hasQuery = q !== 'all' && q !== '';
  const hasCategory = category !== 'all' && category !== '';
  const title = hasQuery
    ? `Results for “${q}”`
    : hasCategory
      ? category
      : 'All Toys';

  const crumbs: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/search' },
  ];
  if (hasCategory) crumbs.push({ label: category });

  // Active filter chips (each removes its own filter)
  const chips = [
    hasQuery && { label: `Search: ${q}`, href: getFilterUrl({ query: 'all' }) },
    hasCategory && { label: category, href: getFilterUrl({ c: 'all' }) },
    price !== 'all' && {
      label: price
        .split('-')
        .map((v) => formatCurrency(Number(v), { cents: false }))
        .join(' – '),
      href: getFilterUrl({ p: 'all' }),
    },
    rating !== 'all' && {
      label: `${rating} stars & up`,
      href: getFilterUrl({ r: 'all' }),
    },
  ].filter(Boolean) as { label: string; href: string }[];

  const firstIndex = (Number(page) - 1) * 12 + 1;

  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className='wrapper flex flex-col gap-10 !pb-20 !pt-5 lg:flex-row lg:gap-[60px]'>
        {/* Sidebar */}
        <aside className='flex w-full shrink-0 flex-col gap-8 lg:w-[290px] lg:gap-[50px]'>
          <SidebarCard title='Product categories'>
            <ul className='flex flex-col gap-6 md:gap-8'>
              {[{ category: 'all', label: 'All products' }]
                .concat(
                  categories.map((x) => ({
                    category: x.category,
                    label: x.category,
                  }))
                )
                .map((x) => {
                  const active =
                    x.category === 'all'
                      ? !hasCategory
                      : category === x.category;
                  return (
                    <li key={x.category}>
                      <Link
                        href={getFilterUrl({ c: x.category })}
                        className={cn(
                          'flex items-center gap-2 font-bold leading-[1.2] hover:text-brand-blue',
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
                          width={18}
                          height={18}
                        />
                        {x.label}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </SidebarCard>

          <SidebarCard title='Filter by price'>
            <PriceFilter key={price} />
          </SidebarCard>

          <SidebarCard title='Filter by rating'>
            <ul className='flex flex-col gap-4'>
              {ratings.map((r) => (
                <li key={r}>
                  <Link
                    href={getFilterUrl({
                      r: rating === `${r}` ? 'all' : `${r}`,
                    })}
                    aria-current={rating === `${r}` ? 'true' : undefined}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-2 py-1 font-semibold transition-colors hover:bg-brand-pink',
                      rating === `${r}` && 'bg-brand-pink'
                    )}
                  >
                    <Rating value={r} />
                    <span className='text-sm'>& up</span>
                  </Link>
                </li>
              ))}
            </ul>
          </SidebarCard>

          {popularItems.length > 0 && (
            <div className='hidden lg:block'>
              <SidebarCard title='Popular products'>
                <PopularProducts products={popularItems} />
              </SidebarCard>
            </div>
          )}
        </aside>

        {/* Products */}
        <section className='flex min-w-0 flex-1 flex-col gap-8 lg:gap-10'>
          <h1 className='section-title'>{title}</h1>

          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex items-center gap-8'>
              <div className='flex items-center gap-3'>
                <Link
                  href={getFilterUrl({ v: 'grid' })}
                  aria-label='Grid view'
                  aria-current={!isList ? 'true' : undefined}
                >
                  <Image
                    src={
                      isList
                        ? '/images/icons/view-grid-off.svg'
                        : '/images/icons/view-grid-on.svg'
                    }
                    alt=''
                    width={30}
                    height={30}
                  />
                </Link>
                <Link
                  href={getFilterUrl({ v: 'list' })}
                  aria-label='List view'
                  aria-current={isList ? 'true' : undefined}
                >
                  <Image
                    src={
                      isList
                        ? '/images/icons/view-list-on.svg'
                        : '/images/icons/view-list-off.svg'
                    }
                    alt=''
                    width={30}
                    height={30}
                  />
                </Link>
              </div>
              <SortSelect sort={sort} />
            </div>
            {items.length > 0 && (
              <p className='font-semibold leading-[1.4] text-[#171717]'>
                Showing {firstIndex}–{firstIndex + items.length - 1} results
              </p>
            )}
          </div>

          {chips.length > 0 && (
            <div className='flex flex-wrap items-center gap-2'>
              {chips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className='flex items-center gap-1 rounded-full bg-brand-pink px-3 py-1.5 text-sm font-semibold text-brand-ink2 hover:bg-brand-pink/70'
                >
                  {chip.label}
                  <X className='size-3.5' aria-label='Remove filter' />
                </Link>
              ))}
              <Link
                href='/search'
                className='px-2 text-sm font-semibold text-brand-blue hover:underline'
              >
                Clear all
              </Link>
            </div>
          )}

          {items.length === 0 ? (
            <div className='flex flex-col items-center gap-4 rounded-[20px] border border-dashed border-brand-line py-16 text-center'>
              <p className='font-heading text-2xl'>No toys found</p>
              <p className='text-brand-gray'>
                Try another category or widen the price range.
              </p>
              <Link
                href='/search'
                className='rounded-full bg-brand-yellow px-6 py-2.5 font-bold text-brand-ink'
              >
                Show all toys
              </Link>
            </div>
          ) : isList ? (
            <div className='flex flex-col gap-6'>
              {items.map((product) => (
                <ProductListItem
                  key={product.id}
                  product={product}
                  cart={cart}
                />
              ))}
            </div>
          ) : (
            <div className='grid grid-cols-1 gap-x-[19px] gap-y-8 sm:grid-cols-2 xl:grid-cols-3'>
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {products.totalPages > 1 && (
            <div className='flex justify-center pt-5'>
              <Pagination page={page} totalPages={products.totalPages} />
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default SearchPage;
