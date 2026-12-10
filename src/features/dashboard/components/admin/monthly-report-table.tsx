import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { averageOrderValue, toNumber } from '@/features/dashboard/metrics';
import type { MonthlyReportRow } from '@/features/dashboard/types';

const monthName = (month: string) =>
  new Date(`${month}T00:00:00Z`).toLocaleDateString('en-GB', {
    month: 'long',
    timeZone: 'UTC',
  });

const sum = (rows: MonthlyReportRow[], pick: (r: MonthlyReportRow) => number) =>
  rows.reduce((total, row) => total + pick(row), 0);

// The year month by month, with a total row
const MonthlyReportTable = ({ rows }: { rows: MonthlyReportRow[] }) => {
  const totals = {
    orders: sum(rows, (r) => r.orders),
    units: sum(rows, (r) => r.units),
    revenue: sum(rows, (r) => toNumber(r.revenue)),
    deliveryCharges: sum(rows, (r) => toNumber(r.deliveryCharges)),
  };
  const money = (value: number | string | null) =>
    formatCurrency(value, { cents: false });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead className='text-right'>Orders</TableHead>
          <TableHead className='text-right'>Units</TableHead>
          <TableHead className='text-right'>Revenue</TableHead>
          <TableHead className='text-right'>Avg order</TableHead>
          <TableHead className='text-right'>Delivery charges</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow
            key={row.month}
            className={row.orders === 0 ? 'text-muted-foreground' : undefined}
          >
            <TableCell>{monthName(row.month)}</TableCell>
            <TableCell className='text-right tabular-nums'>
              {formatNumber(row.orders)}
            </TableCell>
            <TableCell className='text-right tabular-nums'>
              {formatNumber(row.units)}
            </TableCell>
            <TableCell className='text-right tabular-nums'>
              {money(row.revenue)}
            </TableCell>
            <TableCell className='text-right tabular-nums'>
              {money(averageOrderValue(toNumber(row.revenue), row.orders))}
            </TableCell>
            <TableCell className='text-right tabular-nums'>
              {money(row.deliveryCharges)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className='font-semibold'>
          <TableCell>Total</TableCell>
          <TableCell className='text-right tabular-nums'>
            {formatNumber(totals.orders)}
          </TableCell>
          <TableCell className='text-right tabular-nums'>
            {formatNumber(totals.units)}
          </TableCell>
          <TableCell className='text-right tabular-nums'>
            {money(totals.revenue)}
          </TableCell>
          <TableCell className='text-right tabular-nums'>
            {money(averageOrderValue(totals.revenue, totals.orders))}
          </TableCell>
          <TableCell className='text-right tabular-nums'>
            {money(totals.deliveryCharges)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
};

export default MonthlyReportTable;
