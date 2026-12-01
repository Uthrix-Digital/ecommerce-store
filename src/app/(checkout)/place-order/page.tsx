import { requireUser } from '@/lib/auth/guards';
import { getMyCart } from '@/features/cart/queries';
import { getUserById } from '@/features/users/queries';
import { ShippingAddress } from '@/features/checkout/types';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import PlaceOrderForm from '@/features/orders/components/place-order-form';
import {
  PAYMENT_METHODS,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';

export const metadata: Metadata = {
  title: 'Place Order',
};

const EditLink = ({ href }: { href: string }) => (
  <Link
    href={href}
    className='rounded-lg border border-brand-line px-3 py-1 text-sm font-semibold text-brand-blue hover:border-brand-blue'
  >
    Edit
  </Link>
);

const PlaceOrderPage = async () => {
  const cart = await getMyCart();
  const { userId } = await requireUser();

  const user = await getUserById(userId);

  if (!cart || cart.items.length === 0) redirect('/cart');
  if (!user.address) redirect('/shipping-address');
  // A saved method the store no longer offers (e.g. PayPal) must be re-picked
  if (!user.paymentMethod || !PAYMENT_METHODS.includes(user.paymentMethod)) {
    redirect('/payment-method');
  }

  const userAddress = user.address as ShippingAddress;

  return (
    <CheckoutShell step={3}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,492px)_minmax(0,400px)] lg:justify-between'>
        <div className='flex flex-col gap-10'>
          <CheckoutCard
            title='Delivery info'
            action={<EditLink href='/shipping-address' />}
          >
            <AddressBlock address={userAddress} />
          </CheckoutCard>
          <CheckoutCard
            title='Payment'
            subtitle='Pay in cash when your order is delivered.'
            action={<EditLink href='/payment-method' />}
          >
            <p className='flex items-center gap-2 font-semibold text-brand-ink'>
              <span className='size-3 rounded-full border-[3px] border-brand-blue' />
              {paymentMethodLabel(user.paymentMethod)}
            </p>
          </CheckoutCard>
        </div>
        <OrderSummary {...cart}>
          <PlaceOrderForm />
        </OrderSummary>
      </div>
    </CheckoutShell>
  );
};

export default PlaceOrderPage;
