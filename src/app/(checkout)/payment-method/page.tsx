import { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guards';
import { getUserById } from '@/features/users/queries';
import { getMyCart } from '@/features/cart/queries';
import PaymentMethodForm from '@/features/checkout/components/payment-method-form';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import OrderSummary from '@/features/checkout/components/order-summary';

export const metadata: Metadata = {
  title: 'Select Payment Method',
};

const getCartSafe = async () => {
  try {
    return await getMyCart();
  } catch {
    return undefined;
  }
};

const PaymentMethodPage = async () => {
  const { userId } = await requireUser();

  const [user, cart] = await Promise.all([getUserById(userId), getCartSafe()]);

  return (
    <CheckoutShell step={2}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,492px)_minmax(0,400px)] lg:justify-between'>
        <PaymentMethodForm preferredPaymentMethod={user.paymentMethod} />
        {cart && cart.items.length > 0 && <OrderSummary {...cart} />}
      </div>
    </CheckoutShell>
  );
};

export default PaymentMethodPage;
