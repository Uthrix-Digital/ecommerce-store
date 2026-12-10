import type { Metadata } from 'next';
import Link from 'next/link';
import { categoryPath } from '@/lib/sitemap';
import { notFound } from 'next/navigation';
import { Banknote } from 'lucide-react';
import { getAllProducts, getProductBySlug } from '@/features/products/queries';
import ProductImages from '@/features/products/components/product-images';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import ProductTabs from '@/features/products/components/product-tabs';
import ProductCard from '@/features/products/components/product-card';
import Rating from '@/features/products/components/rating';
import AddToBag from '@/features/bag/components/add-to-bag';
import { getMyBag } from '@/features/bag/queries';
import ReviewList from '@/features/reviews/components/review-list';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import MobileActionBar from '@/components/mobile/mobile-action-bar';
import { Product } from '@/features/products/types';
import { getSession } from '@/lib/auth/guards';
import { paymentMethodLabel } from '@/features/checkout/payment-methods';
import { getAvailablePaymentMethods } from '@/features/checkout/queries';
import { siteConfig } from '@/config/site';
import { currencyConfig } from '@/config/currency';
import { baseOpenGraph, toMetaDescription } from '@/lib/metadata';
import TrackEvent from '@/features/analytics/components/track-event';
import JsonLd from '@/components/shared/json-ld';
import { socialIcons, type SocialName } from '@/components/shared/social-icons';
import { productJsonLd } from '@/lib/structured-data';
import { convertToPlainObject, formatCurrency, formatId } from '@/lib/utils';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product not found' };

  const url = `/product/${product.slug}`;
  const description = toMetaDescription(product.description);

  return {
    title: product.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...baseOpenGraph,
      url,
      title: product.name,
      description,
      // Relative /api/files/... paths resolve against metadataBase
      images: product.images.slice(0, 4).map((src) => ({
        url: src,
        alt: product.name,
      })),
    },
  };
}

const ProductDetailsPage = async (props: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await props.params;

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const session = await getSession();
  const userId = session?.user?.id;

  const [bag, related, paymentMethods] = await Promise.all([
    getMyBag(),
    getAllProducts({
      query: 'all',
      category: product.category.slug,
      page: 1,
      limit: 5,
    }),
    getAvailablePaymentMethods(),
  ]);

  const relatedProducts = (convertToPlainObject(related.data) as Product[])
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const inStock = product.stock > 0;
  const bagItem = {
    productId: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    qty: 1,
    image: product.images![0],
  };
  const pageUrl = encodeURIComponent(
    `${siteConfig.url}/product/${product.slug}`
  );
  const shareLinks: { name: SocialName; href: string }[] = [
    {
      name: 'Twitter',
      href: `https://twitter.com/intent/tweet?url=${pageUrl}&text=${encodeURIComponent(product.name)}`,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`,
    },
    {
      name: 'Pinterest',
      href: `https://pinterest.com/pin/create/button/?url=${pageUrl}&description=${encodeURIComponent(product.name)}`,
    },
  ];

  return (
    <>
      {/* Product tags the Meta Pixel reads from the page (catalog matching
          for ads). Next's openGraph has no product type, so they are written
          here. They stream in the body (head is already sent), which the
          pixel doesn't mind; link previews only need the og:* tags above. */}
      <meta property='product:price:amount' content={product.price} />
      <meta property='product:price:currency' content={currencyConfig.code} />
      <meta
        property='product:availability'
        content={inStock ? 'in stock' : 'out of stock'}
      />
      <meta property='product:retailer_item_id' content={product.id} />
      <JsonLd
        data={productJsonLd({ ...product, category: product.category.name })}
      />
      <TrackEvent
        event={{
          name: 'view_item',
          value: Number(product.price),
          items: [
            {
              id: product.id,
              name: product.name,
              category: product.category.name,
              price: Number(product.price),
              quantity: 1,
            },
          ],
        }}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/search' },
          { label: product.name },
        ]}
      />

      <div className='wrapper flex flex-col gap-16 !pb-20 !pt-8 max-md:!pb-28 md:gap-20'>
        <section className='grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,610px)_minmax(0,560px)] lg:justify-between'>
          {/* Gallery */}
          <ProductImages
            images={product.images}
            name={product.name}
            action={
              <WatchlistButton
                productId={product.id}
                productName={product.name}
              />
            }
          />

          {/* Details */}
          <div className='flex flex-col gap-8'>
            <div className='flex flex-col gap-4'>
              <h1 className='text-2xl font-semibold leading-[1.3] text-brand-ink md:text-[30px]'>
                {product.name}
              </h1>
              <p className='font-price text-2xl font-semibold text-brand-ink md:text-[28px]'>
                {formatCurrency(product.price)}
              </p>
              <a href='#reviews' className='flex items-center gap-2'>
                <Rating value={Number(product.rating)} />
                <span className='text-sm text-brand-ink2'>
                  ({product.numReviews}{' '}
                  {product.numReviews === 1 ? 'Review' : 'Reviews'})
                </span>
              </a>
              <p className='line-clamp-6 leading-[1.4] text-brand-ink2'>
                {product.description}
              </p>
            </div>

            <div className='flex items-center gap-3'>
              <span className='font-semibold text-brand-ink'>Share this:</span>
              {shareLinks.map((s) => {
                const Icon = socialIcons[s.name];
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={`Share on ${s.name}`}
                    className='flex-center size-8 rounded-full bg-brand-blue/10 text-brand-blue transition hover:bg-brand-blue hover:text-white'
                  >
                    <Icon className='size-4' aria-hidden='true' />
                  </a>
                );
              })}
            </div>

            <div className='flex flex-col gap-2'>
              {inStock ? (
                // Phones use the buy bar at the bottom instead
                <div className='hidden w-full max-w-[240px] md:block'>
                  <AddToBag bag={bag} item={bagItem} />
                </div>
              ) : (
                <span className='w-fit rounded-full bg-brand-red px-4 py-1.5 text-sm font-semibold text-white'>
                  Out of stock
                </span>
              )}
            </div>

            <div className='flex flex-col gap-4 rounded-[10px] border border-brand-line px-4 py-3.5'>
              <h2 className='font-semibold text-brand-ink'>Product details</h2>
              <dl className='grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-brand-ink2 sm:grid-cols-2'>
                <div>
                  <dt className='inline font-semibold text-brand-ink'>
                    Brand:{' '}
                  </dt>
                  <dd className='inline'>{product.brand}</dd>
                </div>
                <div>
                  <dt className='inline font-semibold text-brand-ink'>
                    Category:{' '}
                  </dt>
                  <dd className='inline'>
                    <Link
                      href={categoryPath(product.category.slug)}
                      className='hover:text-brand-blue'
                    >
                      {product.category.name}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className='inline font-semibold text-brand-ink'>
                    Availability:{' '}
                  </dt>
                  <dd
                    className={
                      inStock
                        ? 'inline text-brand-green'
                        : 'inline text-brand-red'
                    }
                  >
                    {inStock ? 'In stock' : 'Out of stock'}
                  </dd>
                </div>
                <div>
                  <dt className='inline font-semibold text-brand-ink'>
                    Product code:{' '}
                  </dt>
                  <dd className='inline uppercase'>{formatId(product.id)}</dd>
                </div>
              </dl>
            </div>

            <div className='flex flex-col gap-4 rounded-[10px] border border-brand-line px-4 py-3.5'>
              <h2 className='font-semibold text-brand-ink'>Payment options</h2>
              <ul className='flex flex-wrap gap-2'>
                {paymentMethods.map((m) => (
                  <li
                    key={m}
                    className='flex items-center gap-1.5 rounded-md border border-brand-line bg-white px-2.5 py-1.5 text-xs font-semibold text-brand-ink2'
                  >
                    <Banknote className='size-4 text-brand-blue' />
                    {paymentMethodLabel(m)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <ProductTabs
          description={product.description}
          reviewCount={product.numReviews}
          reviews={
            <ReviewList
              userId={userId || ''}
              productId={product.id}
              productSlug={product.slug}
            />
          }
        />

        {relatedProducts.length > 0 && (
          <section className='flex flex-col gap-10 md:gap-[50px]'>
            <h2 className='section-title text-center'>Related products</h2>
            <div className='grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-4'>
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Phones: price and Add to bag always in reach */}
      <MobileActionBar className='flex items-center justify-between gap-4'>
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-xs text-brand-gray'>
            {product.name}
          </span>
          <span className='font-price text-lg font-semibold text-brand-ink'>
            {formatCurrency(product.price)}
          </span>
        </div>
        {inStock ? (
          <div className='shrink-0'>
            <AddToBag bag={bag} item={bagItem} size='lg' />
          </div>
        ) : (
          <span className='shrink-0 rounded-full bg-brand-red px-4 py-1.5 text-sm font-semibold text-white'>
            Out of stock
          </span>
        )}
      </MobileActionBar>
    </>
  );
};

export default ProductDetailsPage;
