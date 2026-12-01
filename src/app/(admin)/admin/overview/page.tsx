import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getOrderSummary } from '@/features/orders/queries';
import {
  OPEN_ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
} from '@/features/orders/status';
import OrderStatusBadge from '@/features/orders/components/admin/order-status-badge';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/utils';
import {
  AlertTriangleIcon,
  BadgeDollarSign,
  Barcode,
  CreditCard,
  Users,
} from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import Charts from './charts';
import { requireAdmin } from '@/lib/auth/guards';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
};

const Kpi = ({
  title,
  icon,
  value,
  hint,
}: {
  title: string;
  icon: React.ReactNode;
  value: string;
  hint?: string;
}) => (
  <Card>
    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
      <CardTitle className='text-sm font-medium'>{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className='text-2xl font-bold'>{value}</div>
      {hint && <p className='text-xs text-muted-foreground'>{hint}</p>}
    </CardContent>
  </Card>
);

const AdminOverviewPage = async () => {
  await requireAdmin();

  const summary = await getOrderSummary();
  const openOrders = OPEN_ORDER_STATUSES.reduce(
    (n, s) => n + summary.ordersByStatus[s],
    0
  );

  return (
    <div className='space-y-4'>
      <h1 className='h2-bold'>Dashboard</h1>
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Kpi
          title='Revenue'
          icon={<BadgeDollarSign />}
          value={formatCurrency(summary.revenue)}
          hint='Paid and delivered orders'
        />
        <Kpi
          title='Orders'
          icon={<CreditCard />}
          value={formatNumber(summary.ordersCount)}
          hint={`${formatNumber(openOrders)} open`}
        />
        <Kpi
          title='Customers'
          icon={<Users />}
          value={formatNumber(summary.usersCount)}
        />
        <Kpi
          title='Products'
          icon={<Barcode />}
          value={formatNumber(summary.productsCount)}
          hint={`${summary.lowStock.length} low on stock`}
        />
      </div>

      <div className='flex flex-wrap gap-2'>
        {ORDER_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/orders?status=${status}`}
            className='rounded-full border bg-background px-3 py-1 text-sm hover:border-brand-blue'
          >
            {ORDER_STATUS_LABELS[status]}{' '}
            <span className='font-semibold'>
              {formatNumber(summary.ordersByStatus[status])}
            </span>
          </Link>
        ))}
      </div>

      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-7'>
        <Card className='col-span-4'>
          <CardHeader>
            <CardTitle>Paid revenue, last 12 months</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.salesData.length > 0 ? (
              <Charts data={{ salesData: summary.salesData }} />
            ) : (
              <p className='py-10 text-center text-sm text-muted-foreground'>
                No paid orders yet
              </p>
            )}
          </CardContent>
        </Card>
        <Card className='col-span-3'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <AlertTriangleIcon
                className='size-5 text-brand-orange'
                aria-hidden='true'
              />
              Low stock
            </CardTitle>
            <p className='text-sm text-muted-foreground'>
              {LOW_STOCK_THRESHOLD} or fewer left
            </p>
          </CardHeader>
          <CardContent>
            {summary.lowStock.length === 0 ? (
              <p className='text-sm text-muted-foreground'>
                Every product is well stocked
              </p>
            ) : (
              <ul className='divide-y'>
                {summary.lowStock.map((product) => (
                  <li
                    key={product.id}
                    className='flex items-center justify-between gap-4 py-2 text-sm'
                  >
                    <Link
                      href={`/admin/products/${product.id}`}
                      className='truncate hover:underline'
                    >
                      {product.name}
                    </Link>
                    <span
                      className={
                        product.stock <= 0
                          ? 'font-semibold text-brand-red'
                          : 'font-semibold'
                      }
                    >
                      {product.stock <= 0 ? 'Out of stock' : product.stock}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>BUYER</TableHead>
                <TableHead>DATE</TableHead>
                <TableHead>TOTAL</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead>ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summary.latestSales.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    {order?.user?.name ? order.user.name : 'Deleted User'}
                  </TableCell>
                  <TableCell>
                    {formatDateTime(order.createdAt).dateOnly}
                  </TableCell>
                  <TableCell>{formatCurrency(order.totalPrice)}</TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className='hover:underline'
                    >
                      Details
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverviewPage;
