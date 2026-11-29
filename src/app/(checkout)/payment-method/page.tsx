import { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guards';
import { getUserById } from '@/features/users/queries';
import PaymentMethodForm from '@/features/checkout/components/payment-method-form';
import CheckoutSteps from '@/features/checkout/components/checkout-steps';

export const metadata: Metadata = {
  title: 'Select Payment Method',
};

const PaymentMethodPage = async () => {
  const { userId } = await requireUser();

  const user = await getUserById(userId);

  return (
    <>
      <CheckoutSteps current={2} />
      <PaymentMethodForm preferredPaymentMethod={user.paymentMethod} />
    </>
  );
};

export default PaymentMethodPage;
