import { formatDateTime, formatId } from '@/lib/utils';
import { Order } from '@/features/orders/types';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import {
  isBankTransfer,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { slipWhatsAppHref } from '@/features/checkout/bank-transfer';
import BankDetails from '@/features/checkout/components/bank-details';
import type { BankAccountDetails } from '@/features/bank-accounts/types';
import { isDeliveredStatus, isPaidStatus } from '@/features/orders/status';

const statusPill = (ok: boolean, okText: string, noText: string) => (
  <span
    className={
      ok
        ? 'w-fit rounded-full bg-brand-green/10 px-3 py-1 text-xs font-semibold text-brand-green'
        : 'w-fit rounded-full bg-brand-red/10 px-3 py-1 text-xs font-semibold text-brand-red'
    }
  >
    {ok ? okText : noText}
  </span>
);

// The customer's read-only view of their order. Admins manage orders on
// /admin/orders/[id] (features/orders/components/admin/order-detail.tsx).
const OrderDetails = ({
  order,
  bankAccounts = [],
}: {
  order: Order;
  // Accounts to pay into while a bank transfer order is unpaid
  bankAccounts?: BankAccountDetails[];
}) => {
  const {
    id,
    shippingAddress,
    orderitems,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    paymentMethod,
    paidAt,
    deliveredAt,
    status,
    cancelledAt,
    paymentSlip,
    slipSentOnWhatsApp,
  } = order;

  const isPaid = isPaidStatus(status);
  const isDelivered = isDeliveredStatus(status);
  const bankTransfer = isBankTransfer(paymentMethod);
  // Still to pay: keep showing where to pay and where to send the slip
  const awaitingTransfer = bankTransfer && status === 'PENDING';
  const whatsapp = awaitingTransfer
    ? slipWhatsAppHref({ amount: totalPrice, orderRef: formatId(id) })
    : null;

  return (
    <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,492px)_minmax(0,400px)] lg:justify-between'>
      <div className='flex flex-col gap-10'>
        {status === 'CANCELLED' && (
          <p className='rounded-[10px] bg-brand-red/10 px-4 py-3 text-sm font-semibold text-brand-red'>
            This order was cancelled
            {cancelledAt && ` on ${formatDateTime(cancelledAt).dateOnly}`}.
          </p>
        )}
        <CheckoutCard title='Payment'>
          <div className='flex flex-col gap-3'>
            <p className='font-semibold text-brand-ink'>
              {paymentMethodLabel(paymentMethod)}
            </p>
            {statusPill(
              isPaid,
              isPaid ? `Paid at ${formatDateTime(paidAt!).dateTime}` : '',
              awaitingTransfer ? 'Awaiting payment check' : 'Not paid'
            )}
            {bankTransfer && (
              <ul className='flex flex-col gap-1 text-sm text-brand-ink2'>
                <li>
                  Payment slip:{' '}
                  {paymentSlip ? (
                    <a
                      href={`/api/orders/${id}/payment-slip`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='font-semibold text-brand-blue hover:underline'
                    >
                      View uploaded slip
                    </a>
                  ) : (
                    'not uploaded'
                  )}
                </li>
                {slipSentOnWhatsApp && <li>You sent the slip on WhatsApp.</li>}
              </ul>
            )}
            {awaitingTransfer && (
              <div className='flex flex-col gap-3'>
                <p className='text-sm text-brand-ink2'>
                  We&apos;ll confirm your payment once we&apos;ve checked your
                  transfer.{' '}
                  {bankAccounts.length > 0
                    ? "Haven't paid yet? Transfer the total to our account and send us the slip on WhatsApp."
                    : "Haven't paid yet? Contact us on WhatsApp for our bank details."}
                </p>
                {bankAccounts.length > 0 && (
                  <BankDetails accounts={bankAccounts} amount={totalPrice} />
                )}
                {whatsapp && (
                  <a
                    href={whatsapp}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='flex h-12 items-center justify-center rounded-lg border border-brand-green font-semibold text-brand-green transition-colors hover:bg-brand-green/10 md:h-[38px]'
                  >
                    Send slip on WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>
        </CheckoutCard>
        <CheckoutCard title='Delivery info'>
          <div className='flex flex-col gap-3'>
            <AddressBlock address={shippingAddress} />
            {statusPill(
              isDelivered,
              isDelivered
                ? `Delivered at ${formatDateTime(deliveredAt!).dateTime}`
                : '',
              'Not delivered'
            )}
          </div>
        </CheckoutCard>
      </div>

      <OrderSummary
        items={orderitems}
        itemsPrice={itemsPrice}
        shippingPrice={shippingPrice}
        taxPrice={taxPrice}
        totalPrice={totalPrice}
        title={`Order ${formatId(id)}`}
      />
    </div>
  );
};

export default OrderDetails;
