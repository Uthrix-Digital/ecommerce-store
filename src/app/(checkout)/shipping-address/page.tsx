import { requireUser } from '@/lib/auth/guards';
import { getMyCart } from '@/features/cart/queries';
import { getUserById } from '@/features/users/queries';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ShippingAddress } from '@/features/checkout/types';
import ShippingAddressForm from '@/features/checkout/components/shipping-address-form';
import CheckoutSteps from '@/features/checkout/components/checkout-steps';

export const metadata: Metadata = {
  title: 'Shipping Address',
};

const ShippingAddressPage = async () => {
  const cart = await getMyCart();

  if (!cart || cart.items.length === 0) redirect('/cart');

  const { userId } = await requireUser();

  const user = await getUserById(userId);

  return (
    <>
      <CheckoutSteps current={1} />
      <ShippingAddressForm address={user.address as ShippingAddress} />
    </>
  );
};

export default ShippingAddressPage;
