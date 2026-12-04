import { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guards';
import { getUserById } from '@/features/users/queries';
import { getMyBag } from '@/features/bag/queries';
import PaymentMethodForm from '@/features/checkout/components/payment-method-form';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import OrderSummary from '@/features/checkout/components/order-summary';
import { getAvailablePaymentMethods } from '@/features/checkout/queries';
import { getActiveBankAccounts } from '@/features/bank-accounts/queries';

export const metadata: Metadata = {
  title: 'Select Payment Method',
};

const getBagSafe = async () => {
  try {
    return await getMyBag();
  } catch {
    return undefined;
  }
};

const PaymentMethodPage = async () => {
  const { userId } = await requireUser();

  const [user, bag, paymentMethods, bankAccounts] = await Promise.all([
    getUserById(userId),
    getBagSafe(),
    getAvailablePaymentMethods(),
    getActiveBankAccounts(),
  ]);

  return (
    <CheckoutShell step={2}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,492px)_minmax(0,400px)] lg:justify-between'>
        <PaymentMethodForm
          preferredPaymentMethod={user.paymentMethod}
          paymentMethods={paymentMethods}
          bankAccounts={bankAccounts}
        />
        {bag && bag.items.length > 0 && <OrderSummary {...bag} />}
      </div>
    </CheckoutShell>
  );
};

export default PaymentMethodPage;
