import { formatDateTime } from '@/lib/utils';
import { formatOrderRef } from '@/features/orders/reference';
import { Order } from '@/features/orders/types';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import {
  isBankTransfer,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { slipWhatsAppHref } from '@/features/checkout/bank-transfer';
import BankTransferPayment from '@/features/orders/components/bank-transfer-payment';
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
  // Still to pay: the only time the store's bank details are shown
  const awaitingTransfer = bankTransfer && status === 'PENDING';
  const whatsapp = awaitingTransfer
    ? slipWhatsAppHref({ amount: totalPrice, orderRef: formatOrderRef(id) })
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
              !awaitingTransfer
                ? 'Not paid'
                : paymentSlip || slipSentOnWhatsApp
                  ? 'Awaiting payment check'
                  : 'Awaiting payment'
            )}
            {/* After payment: what the customer sent, for their records */}
            {bankTransfer && !awaitingTransfer && (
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
              <BankTransferPayment
                orderId={id}
                orderRef={formatOrderRef(id)}
                amount={totalPrice}
                accounts={bankAccounts}
                whatsappHref={whatsapp}
                hasSlip={!!paymentSlip}
                sentOnWhatsApp={slipSentOnWhatsApp}
              />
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
        title={`Order ${formatOrderRef(id)}`}
      />
    </div>
  );
};

export default OrderDetails;
