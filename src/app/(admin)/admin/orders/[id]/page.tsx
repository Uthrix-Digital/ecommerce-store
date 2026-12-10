import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeftIcon } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/guards';
import { getOrderById } from '@/features/orders/queries';
import { OrderShippingAddress } from '@/features/checkout/types';
import { getCampaignOptions } from '@/features/campaigns/queries';
import AdminOrderDetail from '@/features/orders/components/admin/order-detail';

export const metadata: Metadata = {
  title: 'Admin Order',
};

const AdminOrderPage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;

  const [order, campaigns] = await Promise.all([
    getOrderById(id),
    getCampaignOptions(),
  ]);
  if (!order) notFound();

  // paymentResult only holds data from removed online payment providers on
  // older orders; keep it out of the client components.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { paymentResult, ...orderDetails } = order;

  return (
    <div className='space-y-4'>
      <Link
        href='/admin/orders'
        className='inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'
      >
        <ChevronLeftIcon className='size-4' aria-hidden='true' />
        Orders
      </Link>
      <AdminOrderDetail
        campaigns={campaigns}
        order={{
          ...orderDetails,
          shippingAddress: order.shippingAddress as OrderShippingAddress,
        }}
      />
    </div>
  );
};

export default AdminOrderPage;
