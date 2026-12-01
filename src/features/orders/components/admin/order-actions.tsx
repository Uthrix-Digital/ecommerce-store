'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import DeleteDialog from '@/components/shared/delete-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  deleteOrder,
  deliverOrder,
  markOrderAsPaid,
} from '@/features/orders/actions';

// Admin controls for one order. Cash on delivery: the admin records the cash
// ("Mark as paid", which also decrements stock and emails the receipt), then
// marks it delivered.
const OrderActions = ({
  orderId,
  isPaid,
  isDelivered,
}: {
  orderId: string;
  isPaid: boolean;
  isDelivered: boolean;
}) => {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const run = (
    action: (id: string) => Promise<{
      success: boolean;
      message: string;
    }>
  ) =>
    startTransition(async () => {
      const res = await action(orderId);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
    });

  return (
    <div className='flex flex-wrap items-center gap-2'>
      {!isPaid && (
        <Button
          size='sm'
          disabled={isPending}
          onClick={() => run(markOrderAsPaid)}
        >
          {isPending ? 'Saving...' : 'Mark as paid'}
        </Button>
      )}
      {isPaid && !isDelivered && (
        <Button
          size='sm'
          disabled={isPending}
          onClick={() => run(deliverOrder)}
        >
          {isPending ? 'Saving...' : 'Mark as delivered'}
        </Button>
      )}
      <DeleteDialog
        id={orderId}
        action={deleteOrder}
        onDeleted={() => router.replace('/admin/orders')}
      />
    </div>
  );
};

export default OrderActions;
