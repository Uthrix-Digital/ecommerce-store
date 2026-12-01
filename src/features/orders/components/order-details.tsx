'use client';
import { Button } from '@/components/ui/button';
import { formatDateTime, formatId } from '@/lib/utils';
import { Order } from '@/features/orders/types';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { markOrderAsPaid, deliverOrder } from '@/features/orders/actions';
import { paymentMethodLabel } from '@/features/checkout/payment-methods';

const OrderDetailsTable = ({
  order,
  isAdmin,
}: {
  order: Order;
  isAdmin: boolean;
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
    isDelivered,
    isPaid,
    paidAt,
    deliveredAt,
  } = order;

  // Button for an admin to record the cash payment taken on delivery
  const MarkAsPaidButton = () => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    return (
      <Button
        type='button'
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await markOrderAsPaid(order.id);
            toast({
              variant: res.success ? 'default' : 'destructive',
              description: res.message,
            });
          })
        }
      >
        {isPending ? 'processing...' : 'Mark As Paid'}
      </Button>
    );
  };

  // Button to mark order as delivered
  const MarkAsDeliveredButton = () => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    return (
      <Button
        type='button'
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await deliverOrder(order.id);
            toast({
              variant: res.success ? 'default' : 'destructive',
              description: res.message,
            });
          })
        }
      >
        {isPending ? 'processing...' : 'Mark As Delivered'}
      </Button>
    );
  };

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

  return (
    <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,492px)_minmax(0,400px)] lg:justify-between'>
      <div className='flex flex-col gap-10'>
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
      >
        {/* Payment is collected in cash on delivery; an admin records it.
            Older unpaid orders from removed online methods are settled the
            same way. */}
        {isAdmin && !isPaid && <MarkAsPaidButton />}
        {isAdmin && isPaid && !isDelivered && <MarkAsDeliveredButton />}
      </OrderSummary>
    </div>
  );
};

export default OrderDetailsTable;
