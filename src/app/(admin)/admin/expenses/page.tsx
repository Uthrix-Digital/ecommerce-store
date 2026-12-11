import { Metadata } from 'next';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DeleteDialog from '@/components/shared/delete-dialog';
import Pagination from '@/components/shared/pagination';
import { requireAdmin } from '@/lib/auth/guards';
import { cn, formatCurrency } from '@/lib/utils';
import {
  formatPeriodRange,
  parsePeriod,
  PeriodParams,
} from '@/features/dashboard/period';
import PeriodPicker from '@/features/dashboard/components/admin/period-picker';
import ShareList from '@/features/dashboard/components/admin/share-list';
import {
  getExpenses,
  getExpenseTotalsByCategory,
} from '@/features/expenses/queries';
import { deleteExpense } from '@/features/expenses/actions';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  isExpenseCategory,
} from '@/features/expenses/constants';

export const metadata: Metadata = {
  title: 'Expenses',
};

const BASE_PATH = '/admin/expenses';

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const AdminExpensesPage = async (props: {
  searchParams: Promise<PeriodParams & { category?: string; page?: string }>;
}) => {
  await requireAdmin();

  const params = await props.searchParams;
  const period = parsePeriod({ range: 'ytd', ...params });
  const category = isExpenseCategory(params.category)
    ? params.category
    : undefined;
  const page = Number(params.page) || 1;

  const [expenses, byCategory] = await Promise.all([
    getExpenses({ period, category, page }),
    getExpenseTotalsByCategory(period),
  ]);

  const categoryHref = (value?: string) => {
    const qs = new URLSearchParams();
    for (const key of ['range', 'from', 'to'] as const) {
      if (params[key]) qs.set(key, params[key]);
    }
    if (value) qs.set('category', value);
    const query = qs.toString();
    return query ? `${BASE_PATH}?${query}` : BASE_PATH;
  };

  return (
    <div className='space-y-6'>
      <header className='flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h1 className='h2-bold'>Expenses</h1>
            <p className='text-xs text-muted-foreground'>
              {period.label}: {formatPeriodRange(period)}
            </p>
          </div>
          <Button
            render={<Link href='/admin/expenses/create' />}
            nativeButton={false}
            size='sm'
            className='xl:hidden'
          >
            <PlusIcon className='size-4' aria-hidden='true' /> Add expense
          </Button>
        </div>
        <div className='flex flex-col gap-2 xl:items-end'>
          <PeriodPicker period={period} basePath={BASE_PATH} />
          <Button
            render={<Link href='/admin/expenses/create' />}
            nativeButton={false}
            size='sm'
            className='hidden xl:inline-flex'
          >
            <PlusIcon className='size-4' aria-hidden='true' /> Add expense
          </Button>
        </div>
      </header>

      <div className='grid items-start gap-4 xl:grid-cols-12'>
        <div className='space-y-3 xl:col-span-8'>
          <nav aria-label='Filter by category' className='flex flex-wrap gap-2'>
            {[undefined, ...EXPENSE_CATEGORIES].map((value) => (
              <Link
                key={value ?? 'all'}
                href={categoryHref(value)}
                aria-current={value === category ? 'page' : undefined}
                className={cn(
                  'rounded-full border px-3 py-0.5 text-xs font-medium transition-colors',
                  value === category
                    ? 'border-brand-teal bg-brand-teal text-white'
                    : 'bg-background text-muted-foreground hover:text-foreground'
                )}
              >
                {value ? EXPENSE_CATEGORY_LABELS[value] : 'All categories'}
              </Link>
            ))}
          </nav>

          <div className='overflow-x-auto rounded-lg border bg-background'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>DATE</TableHead>
                  <TableHead>CATEGORY</TableHead>
                  <TableHead>DESCRIPTION</TableHead>
                  <TableHead className='text-right'>AMOUNT</TableHead>
                  <TableHead>ACTIONS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.data.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className='py-10 text-center text-muted-foreground'
                    >
                      No expenses in this period
                    </TableCell>
                  </TableRow>
                )}
                {expenses.data.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className='whitespace-nowrap'>
                      {formatDay(expense.spentOn)}
                    </TableCell>
                    <TableCell>
                      {EXPENSE_CATEGORY_LABELS[expense.category]}
                    </TableCell>
                    <TableCell>
                      {expense.description}
                      {expense.campaign && (
                        <span className='block text-xs text-muted-foreground'>
                          Campaign: {expense.campaign}
                        </span>
                      )}
                      {expense.enteredBy && (
                        <span className='block text-xs text-muted-foreground'>
                          by {expense.enteredBy}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className='text-right tabular-nums'>
                      {formatCurrency(expense.amount)}
                    </TableCell>
                    <TableCell className='whitespace-nowrap'>
                      <Button
                        render={<Link href={`/admin/expenses/${expense.id}`} />}
                        nativeButton={false}
                        variant='outline'
                        size='sm'
                      >
                        Edit
                      </Button>
                      <DeleteDialog id={expense.id} action={deleteExpense} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {expenses.totalPages > 1 && (
            <Pagination page={page} totalPages={expenses.totalPages} />
          )}
        </div>

        <Card className='xl:col-span-4'>
          <CardHeader>
            <CardTitle>
              {category ? EXPENSE_CATEGORY_LABELS[category] : 'Total spent'}
            </CardTitle>
            <p className='text-2xl font-bold tabular-nums'>
              {formatCurrency(expenses.total, { cents: false })}
            </p>
          </CardHeader>
          <CardContent>
            <ShareList
              empty='Nothing spent in this period'
              rows={byCategory.map((row) => ({
                key: row.category,
                label: EXPENSE_CATEGORY_LABELS[row.category],
                value: formatCurrency(row.amount, { cents: false }),
                detail: `${row.count} ${row.count === 1 ? 'payment' : 'payments'}`,
                share: row.share,
              }))}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminExpensesPage;
