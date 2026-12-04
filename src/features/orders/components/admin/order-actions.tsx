'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import DeleteDialog from '@/components/shared/delete-dialog';
import { useToast } from '@/hooks/use-toast';
import { deleteOrder, updateOrderStatus } from '@/features/orders/actions';
import {
  ORDER_ACTION_LABELS,
  ORDER_TRANSITIONS,
  OrderStatus,
} from '@/features/orders/status';
import { isBankTransfer } from '@/features/checkout/payment-methods';
import { formatOrderRef } from '@/features/orders/reference';
import { formatCurrency } from '@/lib/utils';

// Admin controls for one order: a button per move the state machine allows
// from the current status. "Mark as paid" records the payment, takes the stock
// and emails the receipt; cancelling a paid order puts the stock back.
// A bank transfer is only marked paid after the admin confirms the money is in
// the bank account: a slip alone can be faked or reused.
const OrderActions = ({
  orderId,
  status,
  paymentMethod,
  totalPrice,
}: {
  orderId: string;
  status: OrderStatus;
  paymentMethod: string;
  totalPrice: string;
}) => {
  const [isPending, startTransition] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmTransfer, setConfirmTransfer] = useState(false);
  const bankTransfer = isBankTransfer(paymentMethod);
  const { toast } = useToast();
  const router = useRouter();

  const moveTo = (to: OrderStatus) =>
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, to);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      setConfirmCancel(false);
      setConfirmTransfer(false);
    });

  const next = ORDER_TRANSITIONS[status];

  return (
    <div className='flex flex-wrap items-center gap-2'>
      {next
        .filter((to) => to !== 'CANCELLED')
        // A bank transfer's Mark as paid asks for confirmation (below)
        .filter((to) => !(bankTransfer && to === 'PAID'))
        .map((to) => (
          <Button
            key={to}
            size='sm'
            disabled={isPending}
            onClick={() => moveTo(to)}
          >
            {isPending ? 'Saving...' : ORDER_ACTION_LABELS[to]}
          </Button>
        ))}

      {bankTransfer && next.includes('PAID') && (
        <AlertDialog open={confirmTransfer} onOpenChange={setConfirmTransfer}>
          <AlertDialogTrigger asChild>
            <Button size='sm' disabled={isPending}>
              {ORDER_ACTION_LABELS.PAID}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Has the transfer arrived?</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className='space-y-2'>
                  <p>
                    Check your bank account (statement or banking app) for{' '}
                    <strong>{formatCurrency(totalPrice)}</strong> for order{' '}
                    <strong>{formatOrderRef(orderId)}</strong>. A slip alone is
                    not proof: it can be edited or reused.
                  </p>
                  <p>
                    Marking it paid takes the items from stock and emails the
                    customer a receipt.
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Not yet</AlertDialogCancel>
              <Button
                size='sm'
                disabled={isPending}
                onClick={() => moveTo('PAID')}
              >
                {isPending ? 'Saving...' : 'Money received: mark as paid'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {next.includes('CANCELLED') && (
        <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
          <AlertDialogTrigger asChild>
            <Button size='sm' variant='outline' disabled={isPending}>
              {ORDER_ACTION_LABELS.CANCELLED}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
              <AlertDialogDescription>
                {status === 'PAID'
                  ? 'The items go back into stock. This cannot be undone.'
                  : 'This cannot be undone.'}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep order</AlertDialogCancel>
              <Button
                variant='destructive'
                size='sm'
                disabled={isPending}
                onClick={() => moveTo('CANCELLED')}
              >
                {isPending ? 'Cancelling...' : 'Cancel order'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* A paid order holds stock: cancel it (restocks) before deleting */}
      {status !== 'PAID' && (
        <DeleteDialog
          id={orderId}
          action={deleteOrder}
          onDeleted={() => router.replace('/admin/orders')}
        />
      )}
    </div>
  );
};

export default OrderActions;
