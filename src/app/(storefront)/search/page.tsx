import Link from 'next/link';
import { CheckIcon, LayoutGridIcon, ListIcon, X } from 'lucide-react';
import ProductCard from '@/features/products/components/product-card';
import SidebarCard from '@/features/products/components/shop/sidebar-card';
import MobileFilters from '@/features/products/components/shop/mobile-filters';
import PriceFilter from '@/features/products/components/shop/price-filter';
import SortSelect from '@/features/products/components/shop/sort-select';
import PopularProducts from '@/features/products/components/shop/popular-products';
import ProductListItem from '@/features/products/components/shop/product-list-item';
import { Crumb } from '@/components/shared/breadcrumbs';
import PageBanner from '@/components/shared/page-banner';
import Pagination from '@/components/shared/pagination';
import { getAllProducts } from '@/features/products/queries';
import {
  findCategoryByParam,
  getStoreCategories,
} from '@/features/categories/queries';
import { permanentRedirect } from 'next/navigation';
import { getMyBag } from '@/features/bag/queries';
import { Product } from '@/features/products/types';
import { convertToPlainObject, cn, formatCurrency } from '@/lib/utils';
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import {
  NEW_ARRIVALS_CATEGORY,
  NEW_ARRIVALS_LABEL,
} from '@/features/products/constants';
import { noIndex, noIndexFollow, pageAlternates } from '@/lib/metadata';
import { categoryPath } from '@/lib/sitemap';
import { PAGE_SIZE } from '@/config/pagination';
import { itemListJsonLd } from '@/lib/structured-data';
import JsonLd from '@/components/shared/json-ld';
import TrackEvent from '@/features/analytics/components/track-event';

// Which views of this page may rank:
// - /search (all products) and /search?category=<slug> (a listed category,
//   first page) are the shop's listing pages: indexable, with that clean URL as
//   canonical whatever sort or view is chosen.
// - Page 2+ of those: not indexed, but followed to reach the products.
// - A text query or price filter: never indexed (endless near-duplicates).
export async function generateMetadata(props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    price?: string;
    page?: string;
  }>;
}): Promise<Metadata> {
  const {
    q = 'all',
    category = 'all',
    price = 'all',
    page = '1',
  } = await props.searchParams;

  const isQuerySet = q !== 'all' && q.trim() !== '';
  const isCategorySet = category !== 'all' && category.trim() !== '';
  const isPriceSet = price !== 'all' && price.trim() !== '';
  const isFirstPage = Number(page) <= 1;

  if (isQuerySet || isPriceSet) {
    return {
      title: [
        'Search',
        isQuerySet && `“${q}”`,
        isCategorySet && `in ${category}`,
        isPriceSet && `(price ${price})`,
      ]
        .filter(Boolean)
        .join(' '),
      robots: noIndex,
    };
  }

  // Changes with every new product and overlaps the other listings
  if (category === NEW_ARRIVALS_CATEGORY) {
    return {
      title: NEW_ARRIVALS_LABEL,
      description: `The newest toys at ${siteConfig.name}. ${siteConfig.tagline}`,
      robots: noIndexFollow,
    };
  }

  if (isCategorySet) {
    const categories = await getStoreCategories();
    const known = categories.find((c) => c.slug === category);
    const name = known?.name ?? category;
    return {
      title: `${name} for kids in ${siteConfig.country.name}`,
      description: `Shop ${name} for babies and kids at ${siteConfig.name}. ${siteConfig.tagline} Island-wide delivery across ${siteConfig.country.name}, cash on delivery or bank transfer.`,
      alternates: pageAlternates(categoryPath(known?.slug ?? category)),
      ...listingRobots(known ? isFirstPage : null),
    };
  }

  return {
    title: `Shop all toys and gifts for kids in ${siteConfig.country.name}`,
    description: `Browse every toy and gift for babies and kids at ${siteConfig.name}. ${siteConfig.tagline} Island-wide delivery across ${siteConfig.country.name}, cash on delivery or bank transfer.`,
    alternates: pageAlternates('/search'),
    ...listingRobots(isFirstPage),
  };
}

// An indexable page must leave `robots` out entirely: `robots: undefined`
// would replace the root layout's noindex on preview deploys.
// null = not a real listing (unknown category).
function listingRobots(firstPage: boolean | null): Pick<Metadata, 'robots'> {
  if (firstPage === null) return { robots: noIndex };
  return firstPage ? {} : { robots: noIndexFollow };
}

const getBagSafe = async () => {
  try {
    return await getMyBag();
  } catch {
    return undefined; // no bag cookie yet
  }
};

const SearchPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    price?: string;
    sort?: string;
    page?: string;
    view?: string;
  }>;
}) => {
  const {
    q = 'all',
    category = 'all',
    price = 'all',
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
    pg,
    v,
    query,
  }: {
    c?: string;
    p?: string;
    s?: string;
    pg?: string;
    v?: string;
    query?: string;
  }) => {
    const params = { q, category, price, sort, page, view };

    if (c) params.category = c;
    if (p) params.price = p;
    if (s) params.sort = s;
    if (pg) params.page = pg;
    if (v) params.view = v;
    if (query) params.q = query;
    // Changing a filter starts again from the first page
    if (c || p || query) params.page = '1';

    return `/search?${new URLSearchParams(params).toString()}`;
  };

  const hasCategory = category !== 'all' && category !== '';
  const isNewArrivals = category === NEW_ARRIVALS_CATEGORY;

  // Links from before categories had slugs used the name
  // (?category=Felt%20Toys): send them to the slug URL for good.
  const current =
    hasCategory && !isNewArrivals ? await findCategoryByParam(category) : null;
  if (current && current.slug !== category) {
    permanentRedirect(getFilterUrl({ c: current.slug }));
  }

  const [products, categories, popular, bag] = await Promise.all([
    getAllProducts({
      query: q,
      category,
      price,
      sort,
      page: Number(page),
    }),
    getStoreCategories(),
    getAllProducts({ query: 'all', page: 1, limit: 3, sort: 'rating' }),
    getBagSafe(),
  ]);

  const items = convertToPlainObject(products.data) as Product[];
  const popularItems = convertToPlainObject(popular.data) as Product[];

  const hasQuery = q !== 'all' && q !== '';
  const categoryLabel = isNewArrivals
    ? NEW_ARRIVALS_LABEL
    : (current?.name ?? category);
  const title = hasQuery
    ? `Results for “${q}”`
    : hasCategory
      ? categoryLabel
      : 'All Products';

  const crumbs: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/search' },
  ];
  if (hasCategory) crumbs.push({ label: categoryLabel });

  // Active filter chips (each removes its own filter)
  const chips = [
    hasQuery && { label: `Search: ${q}`, href: getFilterUrl({ query: 'all' }) },
    hasCategory && { label: categoryLabel, href: getFilterUrl({ c: 'all' }) },
    price !== 'all' && {
      label: price
        .split('-')
        .map((v) => formatCurrency(Number(v), { cents: false }))
        .join(' – '),
      href: getFilterUrl({ p: 'all' }),
    },
  ].filter(Boolean) as { label: string; href: string }[];

  const firstIndex = (Number(page) - 1) * PAGE_SIZE + 1;

  // Shown in the sidebar from md up, and in the Filters sheet on phones
  const filters = (
    <>
      <SidebarCard title='Product categories'>
        <ul className='flex flex-col gap-3.5'>
          {[
            { category: NEW_ARRIVALS_CATEGORY, label: NEW_ARRIVALS_LABEL },
            { category: 'all', label: 'All products' },
          ]
            .concat(
              categories.map((x) => ({
                category: x.slug,
                label: x.name,
              }))
            )
            .map((x) => {
              const active =
                x.category === 'all' ? !hasCategory : category === x.category;
              return (
                <li key={x.category}>
                  <Link
                    href={getFilterUrl({ c: x.category })}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex items-center gap-2.5 text-[15px] font-semibold leading-tight transition-colors hover:text-brand-teal',
                      active ? 'text-brand-teal' : 'text-brand-body'
                    )}
                  >
                    {/* Looks like a checkbox; it is a link to the filter */}
                    <span
                      aria-hidden='true'
                      className={cn(
                        'flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors',
                        active
                          ? 'border-brand-teal bg-brand-teal text-white'
                          : 'border-brand-line bg-white group-hover:border-brand-teal'
                      )}
                    >
                      {active && (
                        <CheckIcon className='size-3' strokeWidth={3} />
                      )}
                    </span>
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
    </>
  );

  return (
    <>
      {hasQuery && (
        <TrackEvent
          // Query only, so paging through results doesn't count as a search
          event={{ name: 'search', term: q }}
        />
      )}
      {/* The products on an indexable listing page (see generateMetadata) */}
      {!hasQuery && !isNewArrivals && price === 'all' && Number(page) <= 1 && (
        <JsonLd data={itemListJsonLd(title, items)} />
      )}
      <PageBanner title={title} crumbs={crumbs} />
      <div className='wrapper flex flex-col gap-10 !pb-20 !pt-8 max-md:gap-6 md:!pt-14 lg:flex-row lg:gap-8'>
        {/* Sidebar */}
        <aside className='hidden w-full shrink-0 flex-col gap-6 md:flex lg:w-[280px]'>
          {filters}

          {popularItems.length > 0 && (
            <div className='hidden lg:block'>
              <SidebarCard title='Popular products'>
                <PopularProducts products={popularItems} />
              </SidebarCard>
            </div>
          )}
        </aside>

        {/* Products */}
        <section className='flex min-w-0 flex-1 flex-col gap-6 max-md:gap-5'>
          {/* Toolbar: result count, filters (phones), sort and view */}
          <div className='flex items-center justify-between gap-3 rounded-full border border-brand-line bg-white py-1.5 pl-1.5 pr-2 sm:pl-5'>
            <p className='hidden truncate text-sm font-semibold text-brand-body sm:block'>
              {items.length > 0
                ? `Showing ${firstIndex}–${firstIndex + items.length - 1} results`
                : 'No results'}
            </p>
            <div className='flex shrink-0 items-center gap-1.5 max-sm:w-full max-sm:justify-between sm:gap-3'>
              <MobileFilters activeCount={chips.length}>
                {filters}
              </MobileFilters>
              <SortSelect sort={sort} />
              <div className='hidden items-center gap-1 sm:flex'>
                <Link
                  href={getFilterUrl({ v: 'grid' })}
                  aria-label='Grid view'
                  aria-current={!isList ? 'true' : undefined}
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full transition-colors',
                    !isList
                      ? 'bg-brand-teal text-white'
                      : 'text-brand-navy hover:bg-brand-teal-soft'
                  )}
                >
                  <LayoutGridIcon className='size-4' />
                </Link>
                <Link
                  href={getFilterUrl({ v: 'list' })}
                  aria-label='List view'
                  aria-current={isList ? 'true' : undefined}
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full transition-colors',
                    isList
                      ? 'bg-brand-teal text-white'
                      : 'text-brand-navy hover:bg-brand-teal-soft'
                  )}
                >
                  <ListIcon className='size-4' />
                </Link>
              </div>
            </div>
          </div>

          {chips.length > 0 && (
            <div className='flex flex-wrap items-center gap-2'>
              {chips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className='flex items-center gap-1 rounded-full bg-brand-teal-soft px-3 py-1.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-teal hover:text-white'
                >
                  {chip.label}
                  <X className='size-3.5' aria-label='Remove filter' />
                </Link>
              ))}
              <Link
                href='/search'
                className='px-2 text-sm font-semibold text-brand-teal hover:underline'
              >
                Clear all
              </Link>
            </div>
          )}

          {items.length === 0 ? (
            <div className='flex flex-col items-center gap-4 rounded-2xl border border-dashed border-brand-line bg-muted/50 px-6 py-16 text-center'>
              <p className='text-2xl font-bold text-brand-navy'>
                No toys found
              </p>
              <p className='text-brand-gray'>
                Try another category or widen the price range.
              </p>
              <Link href='/search' className='btn-pill'>
                Show all toys
              </Link>
            </div>
          ) : isList ? (
            <div className='flex flex-col gap-3 sm:gap-4'>
              {items.map((product) => (
                <ProductListItem key={product.id} product={product} bag={bag} />
              ))}
            </div>
          ) : (
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5'>
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  bag={bag}
                  withAddToBag
                />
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
