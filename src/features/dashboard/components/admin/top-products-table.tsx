import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { formatPercent } from '@/features/dashboard/metrics';
import type { ProductPerformance } from '@/features/dashboard/types';

const TopProductsTable = ({ rows }: { rows: ProductPerformance[] }) =>
  rows.length === 0 ? (
    <p className='py-6 text-center text-sm text-muted-foreground'>
      No sales in this period
    </p>
  ) : (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className='w-10'>#</TableHead>
          <TableHead>Product</TableHead>
          <TableHead className='text-right'>Units</TableHead>
          <TableHead className='text-right'>Revenue</TableHead>
          <TableHead className='text-right'>Share</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={row.productId}>
            <TableCell className='text-muted-foreground'>{index + 1}</TableCell>
            <TableCell>
              <Link
                href={`/admin/products/${row.productId}`}
                className='hover:underline'
              >
                {row.name}
              </Link>
            </TableCell>
            <TableCell className='text-right tabular-nums'>
              {formatNumber(row.units)}
            </TableCell>
            <TableCell className='text-right tabular-nums'>
              {formatCurrency(row.revenue, { cents: false })}
            </TableCell>
            <TableCell className='text-right tabular-nums text-muted-foreground'>
              {formatPercent(row.share)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

export default TopProductsTable;
