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

// Admin controls for one order: a button per move the state machine allows
// from the current status. "Mark as paid" records the payment, takes the stock
// and emails the receipt; cancelling a paid order puts the stock back.
const OrderActions = ({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) => {
  const [isPending, startTransition] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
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
    });

  const next = ORDER_TRANSITIONS[status];

  return (
    <div className='flex flex-wrap items-center gap-2'>
      {next
        .filter((to) => to !== 'CANCELLED')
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
