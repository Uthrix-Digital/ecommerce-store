'use client';
import { Button } from '@/components/ui/button';
import { formatDateTime, formatId } from '@/lib/utils';
import { Order } from '@/features/orders/types';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import {
  PayPalButtons,
  PayPalScriptProvider,
  usePayPalScriptReducer,
} from '@paypal/react-paypal-js';
import {
  createPayPalOrder,
  approvePayPalOrder,
  updateOrderToPaidCOD,
  deliverOrder,
} from '@/features/orders/actions';
import StripePayment from '@/features/orders/components/stripe-payment';

const PAYMENT_LABELS: Record<string, string> = {
  PayPal: 'PayPal',
  Stripe: 'Credit card (Stripe)',
  CashOnDelivery: 'Cash on delivery',
};

const OrderDetailsTable = ({
  order,
  paypalClientId,
  isAdmin,
  stripeClientSecret,
}: {
  order: Omit<Order, 'paymentResult'>;
  paypalClientId: string;
  isAdmin: boolean;
  stripeClientSecret: string | null;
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

  const { toast } = useToast();

  const PrintLoadingState = () => {
    const [{ isPending, isRejected }] = usePayPalScriptReducer();
    let status = '';

    if (isPending) {
      status = 'Loading PayPal...';
    } else if (isRejected) {
      status = 'Error Loading PayPal';
    }
    return status;
  };

  const handleCreatePayPalOrder = async () => {
    const res = await createPayPalOrder(order.id);

    if (!res.success) {
      toast({
        variant: 'destructive',
        description: res.message,
      });
    }

    return res.data;
  };

  const handleApprovePayPalOrder = async (data: { orderID: string }) => {
    const res = await approvePayPalOrder(order.id, data);

    toast({
      variant: res.success ? 'default' : 'destructive',
      description: res.message,
    });
  };

  // Button to mark order as paid
  const MarkAsPaidButton = () => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    return (
      <Button
        type='button'
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await updateOrderToPaidCOD(order.id);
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
              {PAYMENT_LABELS[paymentMethod] ?? paymentMethod}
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
        {/* PayPal Payment */}
        {!isPaid && paymentMethod === 'PayPal' && (
          <div>
            <PayPalScriptProvider options={{ clientId: paypalClientId }}>
              <PrintLoadingState />
              <PayPalButtons
                createOrder={handleCreatePayPalOrder}
                onApprove={handleApprovePayPalOrder}
              />
            </PayPalScriptProvider>
          </div>
        )}

        {/* Stripe Payment */}
        {!isPaid && paymentMethod === 'Stripe' && stripeClientSecret && (
          <StripePayment
            priceInCents={Number(order.totalPrice) * 100}
            orderId={order.id}
            clientSecret={stripeClientSecret}
          />
        )}

        {/* Cash On Delivery */}
        {isAdmin && !isPaid && paymentMethod === 'CashOnDelivery' && (
          <MarkAsPaidButton />
        )}
        {isAdmin && isPaid && !isDelivered && <MarkAsDeliveredButton />}
      </OrderSummary>
    </div>
  );
};

export default OrderDetailsTable;
