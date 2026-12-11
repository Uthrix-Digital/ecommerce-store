import { cn } from '@/lib/utils';
import { ORDER_STATUS_LABELS, OrderStatus } from '@/features/orders/status';

const tone: Record<OrderStatus, string> = {
  PENDING: 'bg-brand-orange/10 text-[#b85d0c]',
  PAID: 'bg-brand-teal/10 text-brand-teal',
  DELIVERED: 'bg-brand-green/10 text-[#1b8a09]',
  CANCELLED: 'bg-muted text-muted-foreground',
};

const OrderStatusBadge = ({ status }: { status: OrderStatus }) => (
  <span
    className={cn(
      'inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
      tone[status]
    )}
  >
    {ORDER_STATUS_LABELS[status]}
  </span>
);

export default OrderStatusBadge;
