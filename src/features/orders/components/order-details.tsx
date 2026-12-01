import { formatDateTime, formatId } from '@/lib/utils';
import { Order } from '@/features/orders/types';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import { paymentMethodLabel } from '@/features/checkout/payment-methods';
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
const OrderDetails = ({ order }: { order: Order }) => {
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
  } = order;

  const isPaid = isPaidStatus(status);
  const isDelivered = isDeliveredStatus(status);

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
              'Not paid'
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
