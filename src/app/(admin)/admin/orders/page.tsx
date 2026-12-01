import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { deleteOrder } from '@/features/orders/actions';
import { getAllOrders } from '@/features/orders/queries';
import {
  isOrderStatus,
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
} from '@/features/orders/status';
import OrderStatusBadge from '@/features/orders/components/admin/order-status-badge';
import { cn, formatCurrency, formatDateTime, formatId } from '@/lib/utils';
import { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Pagination from '@/components/shared/pagination';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';

export const metadata: Metadata = {
  title: 'Admin Orders',
};

const AdminOrdersPage = async (props: {
  searchParams: Promise<{ page?: string; query?: string; status?: string }>;
}) => {
  const {
    page = '1',
    query: searchText,
    status: statusParam,
  } = await props.searchParams;

  await requireAdmin();

  const status = isOrderStatus(statusParam) ? statusParam : undefined;

  const orders = await getAllOrders({
    page: Number(page) || 1,
    query: searchText,
    status,
  });

  // Status tabs keep the search text and go back to page 1
  const tabHref = (tabStatus?: string) => {
    const params = new URLSearchParams();
    if (searchText) params.set('query', searchText);
    if (tabStatus) params.set('status', tabStatus);
    const qs = params.toString();
    return qs ? `/admin/orders?${qs}` : '/admin/orders';
  };

  const tabs = [
    { label: 'All', value: undefined },
    ...ORDER_STATUSES.map((s) => ({ label: ORDER_STATUS_LABELS[s], value: s })),
  ];

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-3'>
        <h1 className='h2-bold'>Orders</h1>
        {searchText && (
          <div>
            Filtered by <i>&quot;{searchText}&quot;</i>{' '}
            <Link href={tabHref(status)}>
              <Button variant='outline' size='sm'>
                Remove Filter
              </Button>
            </Link>
          </div>
        )}
      </div>

      <nav aria-label='Filter by status' className='flex flex-wrap gap-2'>
        {tabs.map((tab) => {
          const active = tab.value === status;
          return (
            <Link
              key={tab.label}
              href={tabHref(tab.value)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                active
                  ? 'border-brand-blue bg-brand-blue text-white'
                  : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className='overflow-x-auto rounded-lg border bg-background'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>DATE</TableHead>
              <TableHead>BUYER</TableHead>
              <TableHead>TOTAL</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className='py-10 text-center text-muted-foreground'
                >
                  No orders found
                </TableCell>
              </TableRow>
            )}
            {orders.data.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{formatId(order.id)}</TableCell>
                <TableCell>
                  {formatDateTime(order.createdAt).dateTime}
                </TableCell>
                <TableCell>{order.user.name}</TableCell>
                <TableCell>{formatCurrency(order.totalPrice)}</TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell>
                  <Button asChild variant='outline' size='sm'>
                    <Link href={`/admin/orders/${order.id}`}>Details</Link>
                  </Button>
                  {/* A paid order holds stock: cancel it before deleting */}
                  {order.status !== 'PAID' && (
                    <DeleteDialog id={order.id} action={deleteOrder} />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {orders.totalPages > 1 && (
        <Pagination page={Number(page) || 1} totalPages={orders.totalPages} />
      )}
    </div>
  );
};

export default AdminOrdersPage;
