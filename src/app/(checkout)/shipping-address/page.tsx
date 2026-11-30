import { requireUser } from '@/lib/auth/guards';
import { getMyCart } from '@/features/cart/queries';
import { getUserById } from '@/features/users/queries';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ShippingAddress } from '@/features/checkout/types';
import ShippingAddressForm from '@/features/checkout/components/shipping-address-form';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import OrderSummary from '@/features/checkout/components/order-summary';

export const metadata: Metadata = {
  title: 'Shipping Address',
};

const ShippingAddressPage = async () => {
  const cart = await getMyCart();

  if (!cart || cart.items.length === 0) redirect('/cart');

  const { userId } = await requireUser();

  const user = await getUserById(userId);

  return (
    <CheckoutShell step={1}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,492px)_minmax(0,400px)] lg:justify-between'>
        <ShippingAddressForm address={user.address as ShippingAddress} />
        <OrderSummary {...cart} />
      </div>
    </CheckoutShell>
  );
};

export default ShippingAddressPage;
