import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeftIcon } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/guards';
import { businessConfig } from '@/config/business';
import { getProductOptions } from '@/features/products/queries';
import { getCampaignOptions } from '@/features/campaigns/queries';
import { zonedToday } from '@/features/dashboard/period';
import ManualOrderForm from '@/features/orders/components/admin/manual-order-form';

export const metadata: Metadata = {
  title: 'New order',
};

const CreateOrderPage = async () => {
  await requireAdmin();

  const [products, campaigns] = await Promise.all([
    getProductOptions(),
    getCampaignOptions(),
  ]);

  return (
    <div className='space-y-4'>
      <Link
        href='/admin/orders'
        className='inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'
      >
        <ChevronLeftIcon className='size-4' aria-hidden='true' />
        Orders
      </Link>
      <div className='space-y-1'>
        <h1 className='h2-bold'>New order</h1>
        <p className='text-sm text-muted-foreground'>
          For an order a customer placed on WhatsApp, Instagram, Messenger or in
          person.
        </p>
      </div>
      {products.length === 0 ? (
        <p className='text-sm text-muted-foreground'>
          Add a product first: every order line is a product from the catalogue.
        </p>
      ) : (
        <ManualOrderForm
          products={products}
          campaigns={campaigns}
          today={zonedToday(new Date(), businessConfig.timeZone)}
        />
      )}
    </div>
  );
};

export default CreateOrderPage;
