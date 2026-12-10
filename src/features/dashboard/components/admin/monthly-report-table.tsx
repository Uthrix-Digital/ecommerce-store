import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn, formatCurrency, formatNumber } from '@/lib/utils';
import {
  averageOrderValue,
  formatPercent,
  profit,
  toNumber,
} from '@/features/dashboard/metrics';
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
    expenses: sum(rows, (r) => toNumber(r.expenses)),
  };
  const totalProfit = profit(totals.revenue, totals.expenses);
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
          <TableHead className='text-right'>Expenses</TableHead>
          <TableHead className='text-right'>Net profit</TableHead>
          <TableHead className='text-right'>Margin</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => {
          const net = profit(toNumber(row.revenue), toNumber(row.expenses));
          return (
            <TableRow
              key={row.month}
              className={
                row.orders === 0 && toNumber(row.expenses) === 0
                  ? 'text-muted-foreground'
                  : undefined
              }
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
              <TableCell className='text-right tabular-nums'>
                {money(row.expenses)}
              </TableCell>
              <TableCell
                className={cn(
                  'text-right tabular-nums',
                  net.net < 0 && 'text-red-700'
                )}
              >
                {money(net.net)}
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                {formatPercent(net.margin)}
              </TableCell>
            </TableRow>
          );
        })}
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
          <TableCell className='text-right tabular-nums'>
            {money(totals.expenses)}
          </TableCell>
          <TableCell
            className={cn(
              'text-right tabular-nums',
              totalProfit.net < 0 && 'text-red-700'
            )}
          >
            {money(totalProfit.net)}
          </TableCell>
          <TableCell className='text-right tabular-nums'>
            {formatPercent(totalProfit.margin)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
};

export default MonthlyReportTable;
