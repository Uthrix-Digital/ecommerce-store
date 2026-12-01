import { Metadata } from 'next';
import { getOrderById } from '@/features/orders/queries';
import { notFound } from 'next/navigation';
import OrderDetails from '@/features/orders/components/order-details';
import { ShippingAddress } from '@/features/checkout/types';
import { requireOrderOwner } from '@/lib/auth/guards';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import { formatId } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Order Details',
};

const OrderDetailsPage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  const { id } = await props.params;

  // Only the order's owner gets past this; admins are sent to /admin/orders/[id]
  await requireOrderOwner(id);

  const order = await getOrderById(id);
  if (!order) notFound();

  // paymentResult only holds data from removed online payment providers on
  // older orders; keep it out of the client component.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { paymentResult, ...orderDetails } = order;

  return (
    <CheckoutShell
      title='Order details'
      crumbs={[
        { label: 'Home', href: '/' },
        { label: 'My orders', href: '/user/profile?tab=orders' },
        { label: `Order ${formatId(order.id)}` },
      ]}
    >
      <OrderDetails
        order={{
          ...orderDetails,
          shippingAddress: order.shippingAddress as ShippingAddress,
        }}
      />
    </CheckoutShell>
  );
};

export default OrderDetailsPage;
