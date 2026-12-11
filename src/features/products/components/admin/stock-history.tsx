import Link from 'next/link';
import type { StockMovementReason } from '@prisma/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn, formatDateTime } from '@/lib/utils';
import { formatOrderRef } from '@/features/orders/reference';

const reasonLabels: Record<StockMovementReason, string> = {
  OPENING_BALANCE: 'Opening balance',
  PRODUCT_CREATED: 'Product created',
  ADJUSTMENT: 'Manual adjustment',
  ORDER_PAID: 'Order paid',
  ORDER_CANCELLED: 'Order cancelled',
};

type Movement = {
  id: string;
  createdAt: Date;
  delta: number;
  stockAfter: number;
  reason: StockMovementReason;
  orderId: string | null;
  note: string | null;
  user: { name: string } | null;
};

// The product's stock ledger: who changed the stock, when, and why
const StockHistory = ({ movements }: { movements: Movement[] }) => (
  <Card>
    <CardHeader>
      <CardTitle>Stock history</CardTitle>
    </CardHeader>
    <CardContent className='overflow-x-auto'>
      {movements.length === 0 ? (
        <p className='text-sm text-muted-foreground'>No stock changes yet</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>DATE</TableHead>
              <TableHead>REASON</TableHead>
              <TableHead className='text-right'>CHANGE</TableHead>
              <TableHead className='text-right'>STOCK</TableHead>
              <TableHead>BY</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movements.map((m) => (
              <TableRow key={m.id}>
                <TableCell className='whitespace-nowrap'>
                  {formatDateTime(m.createdAt).dateTime}
                </TableCell>
                <TableCell>
                  {reasonLabels[m.reason]}
                  {m.orderId && (
                    <>
                      {' '}
                      <Link
                        href={`/admin/orders/${m.orderId}`}
                        className='text-brand-teal hover:underline'
                      >
                        {formatOrderRef(m.orderId)}
                      </Link>
                    </>
                  )}
                  {m.note && (
                    <span className='block text-xs text-muted-foreground'>
                      {m.note}
                    </span>
                  )}
                </TableCell>
                <TableCell
                  className={cn(
                    'text-right font-semibold',
                    m.delta < 0 ? 'text-brand-red' : 'text-[#1b8a09]'
                  )}
                >
                  {m.delta > 0 ? `+${m.delta}` : m.delta}
                </TableCell>
                <TableCell className='text-right'>{m.stockAfter}</TableCell>
                <TableCell className='text-muted-foreground'>
                  {m.user?.name ?? '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </CardContent>
  </Card>
);

export default StockHistory;
