import { Metadata } from 'next';
import { getOrderById } from '@/features/orders/queries';
import { notFound, redirect } from 'next/navigation';
import OrderDetailsTable from '@/features/orders/components/order-details-table';
import { ShippingAddress } from '@/features/checkout/types';
import { auth } from '@/lib/auth';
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

  const order = await getOrderById(id);
  if (!order) notFound();

  const session = await auth();

  // Redirect the user if they don't own the order
  if (order.userId !== session?.user.id && session?.user.role !== 'admin') {
    return redirect('/unauthorized');
  }

  // paymentResult only holds data from removed online payment providers on
  // older orders; keep it out of the client component.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { paymentResult, ...orderDetails } = order;

  return (
    <CheckoutShell
      title='Order details'
      crumbs={[
        { label: 'Home', href: '/' },
        { label: 'My orders', href: '/user/orders' },
        { label: `Order ${formatId(order.id)}` },
      ]}
    >
      <OrderDetailsTable
        order={{
          ...orderDetails,
          shippingAddress: order.shippingAddress as ShippingAddress,
        }}
        isAdmin={session?.user?.role === 'admin' || false}
      />
    </CheckoutShell>
  );
};

export default OrderDetailsPage;
