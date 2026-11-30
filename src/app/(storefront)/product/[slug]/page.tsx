import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Banknote, CreditCard, Wallet } from 'lucide-react';
import {
  getAllProducts,
  getProductBySlug,
} from '@/features/products/queries';
import ProductImages from '@/features/products/components/product-images';
import ProductTabs from '@/features/products/components/product-tabs';
import ProductCard from '@/features/products/components/product-card';
import Rating from '@/features/products/components/rating';
import AddToCart from '@/features/cart/components/add-to-cart';
import { getMyCart } from '@/features/cart/queries';
import ReviewList from '@/features/reviews/components/review-list';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import { Product } from '@/features/products/types';
import { auth } from '@/lib/auth';
import { PAYMENT_METHODS, SERVER_URL } from '@/config';
import { convertToPlainObject, formatCurrency, formatId } from '@/lib/utils';

const PAYMENT_LABELS: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PayPal: { label: 'PayPal', icon: Wallet },
  Stripe: { label: 'Credit / debit card', icon: CreditCard },
  CashOnDelivery: { label: 'Cash on delivery', icon: Banknote },
};

const ProductDetailsPage = async (props: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await props.params;

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const session = await auth();
  const userId = session?.user?.id;

  const [cart, related] = await Promise.all([
    getMyCart(),
    getAllProducts({
      query: 'all',
      category: product.category,
      page: 1,
      limit: 5,
    }),
  ]);

  const relatedProducts = (convertToPlainObject(related.data) as Product[])
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const inStock = product.stock > 0;
  const pageUrl = encodeURIComponent(`${SERVER_URL}/product/${product.slug}`);
  const shareLinks = [
    {
      name: 'Twitter',
      icon: '/images/icons/twitter.svg',
      href: `https://twitter.com/intent/tweet?url=${pageUrl}&text=${encodeURIComponent(product.name)}`,
    },
    {
      name: 'Facebook',
      icon: '/images/icons/facebook.svg',
      href: `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`,
    },
    {
      name: 'Pinterest',
      icon: '/images/icons/pinterest.svg',
      href: `https://pinterest.com/pin/create/button/?url=${pageUrl}&description=${encodeURIComponent(product.name)}`,
    },
  ];

  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/search' },
          { label: product.name },
        ]}
      />

      <div className='wrapper flex flex-col gap-16 !pb-20 !pt-8 md:gap-20'>
        <section className='grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,610px)_minmax(0,560px)] lg:justify-between'>
          {/* Gallery */}
          <ProductImages images={product.images} name={product.name} />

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
              {shareLinks.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={`Share on ${s.name}`}
                  className='opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0'
                >
                  <Image src={s.icon} alt='' width={26} height={26} />
                </a>
              ))}
            </div>

            <div className='flex flex-col gap-2'>
              {inStock ? (
                <div className='w-full max-w-[240px]'>
                  <AddToCart
                    cart={cart}
                    item={{
                      productId: product.id,
                      name: product.name,
                      slug: product.slug,
                      price: product.price,
                      qty: 1,
                      image: product.images![0],
                    }}
                  />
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
                      href={`/search?category=${encodeURIComponent(product.category)}`}
                      className='hover:text-brand-blue'
                    >
                      {product.category}
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className='inline font-semibold text-brand-ink'>
                    Availability:{' '}
                  </dt>
                  <dd
                    className={
                      inStock ? 'inline text-brand-green' : 'inline text-brand-red'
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
              <h2 className='font-semibold text-brand-ink'>
                Guaranteed Safe Checkout
              </h2>
              <ul className='flex flex-wrap gap-2'>
                {PAYMENT_METHODS.map((m) => {
                  const info = PAYMENT_LABELS[m] ?? { label: m, icon: Wallet };
                  const Icon = info.icon;
                  return (
                    <li
                      key={m}
                      className='flex items-center gap-1.5 rounded-md border border-brand-line bg-white px-2.5 py-1.5 text-xs font-semibold text-brand-ink2'
                    >
                      <Icon className='size-4 text-brand-blue' />
                      {info.label}
                    </li>
                  );
                })}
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
            <div className='grid grid-cols-1 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4'>
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default ProductDetailsPage;
