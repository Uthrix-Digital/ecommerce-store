import { Metadata } from 'next';
import { getOrderById } from '@/features/orders/queries';
import { notFound, redirect } from 'next/navigation';
import OrderDetailsTable from '@/features/orders/components/order-details-table';
import { ShippingAddress } from '@/features/checkout/types';
import { auth } from '@/lib/auth';
import { getStripe } from '@/lib/payments/stripe';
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

  let client_secret = null;

  // Check if is not paid and using stripe
  if (order.paymentMethod === 'Stripe' && !order.isPaid) {
    // Create payment intent
    const paymentIntent = await getStripe().paymentIntents.create({
      amount: Math.round(Number(order.totalPrice) * 100),
      currency: 'USD',
      metadata: { orderId: order.id },
    });
    client_secret = paymentIntent.client_secret;
  }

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
        ...order,
        shippingAddress: order.shippingAddress as ShippingAddress,
      }}
      stripeClientSecret={client_secret}
      paypalClientId={process.env.PAYPAL_CLIENT_ID || 'sb'}
        isAdmin={session?.user?.role === 'admin' || false}
      />
    </CheckoutShell>
  );
};

export default OrderDetailsPage;
