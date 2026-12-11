'use client';

import { useState, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';

const AdminSearch = () => {
  const pathname = usePathname();
  const formActionUrl = pathname.includes('/admin/orders')
    ? '/admin/orders'
    : pathname.includes('/admin/users')
      ? '/admin/users'
      : pathname.includes('/admin/reviews')
        ? '/admin/reviews'
        : pathname.includes('/admin/blog')
          ? '/admin/blog'
          : '/admin/products';

  const searchParams = useSearchParams();
  const onOrders = formActionUrl === '/admin/orders';
  // Searching keeps the open orders tab (e.g. Awaiting transfer)
  const status = onOrders ? searchParams.get('status') : null;
  // Searching reviews keeps the "On home page" tab
  const show =
    formActionUrl === '/admin/reviews' ? searchParams.get('show') : null;
  const [queryValue, setQueryValue] = useState(searchParams.get('query') || '');

  useEffect(() => {
    setQueryValue(searchParams.get('query') || '');
  }, [searchParams]);

  return (
    <form action={formActionUrl} method='GET'>
      <Input
        type='search'
        placeholder={onOrders ? 'Name, order # or phone' : 'Search...'}
        aria-label={
          onOrders
            ? 'Search orders by buyer name, order number or phone'
            : 'Search'
        }
        name='query'
        value={queryValue}
        onChange={(e) => setQueryValue(e.target.value)}
        className='w-full max-w-xs md:w-[300px]'
      />
      {status && <input type='hidden' name='status' value={status} />}
      {show && <input type='hidden' name='show' value={show} />}
      <button className='sr-only' type='submit'>
        Search
      </button>
    </form>
  );
};

export default AdminSearch;
