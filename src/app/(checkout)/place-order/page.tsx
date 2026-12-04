import { requireUser } from '@/lib/auth/guards';
import { getMyBag } from '@/features/bag/queries';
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
import { PlaceOrderProvider } from '@/features/orders/components/place-order-provider';
import BankTransferProof from '@/features/orders/components/bank-transfer-proof';
import {
  isBankTransfer,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { isPaymentMethodAvailable } from '@/features/checkout/queries';
import { getActiveBankAccounts } from '@/features/bank-accounts/queries';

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
  const bag = await getMyBag();
  const { userId } = await requireUser();

  const user = await getUserById(userId);

  if (!bag || bag.items.length === 0) redirect('/bag');
  // The courier needs a phone number to deliver
  if (!user.address || !user.phoneNumber) redirect('/shipping-address');
  // A saved method the store no longer offers (e.g. PayPal, or bank transfer
  // with no active bank account) must be re-picked
  if (!(await isPaymentMethodAvailable(user.paymentMethod))) {
    redirect('/payment-method');
  }

  const userAddress = user.address as ShippingAddress;
  const bankTransfer = isBankTransfer(user.paymentMethod);
  const bankAccounts = bankTransfer ? await getActiveBankAccounts() : [];

  return (
    <CheckoutShell step={3}>
      <PlaceOrderProvider paymentMethod={user.paymentMethod!}>
        <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,492px)_minmax(0,400px)] lg:justify-between'>
          <div className='flex flex-col gap-10'>
            <CheckoutCard
              title='Delivery info'
              action={<EditLink href='/shipping-address' />}
            >
              <AddressBlock
                address={{ ...userAddress, phone: user.phoneNumber }}
              />
            </CheckoutCard>
            <CheckoutCard
              title='Payment'
              subtitle={
                bankTransfer
                  ? 'Pay by bank transfer before we ship your order.'
                  : 'Pay in cash when your order is delivered.'
              }
              action={<EditLink href='/payment-method' />}
            >
              <p className='flex items-center gap-2 font-semibold text-brand-ink'>
                <span className='size-3 rounded-full border-[3px] border-brand-blue' />
                {paymentMethodLabel(user.paymentMethod!)}
              </p>
              {bankTransfer && (
                <BankTransferProof
                  amount={bag.totalPrice}
                  bankAccounts={bankAccounts}
                />
              )}
            </CheckoutCard>
          </div>
          <OrderSummary {...bag}>
            <PlaceOrderForm />
          </OrderSummary>
        </div>
      </PlaceOrderProvider>
    </CheckoutShell>
  );
};

export default PlaceOrderPage;
