import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { businessConfig } from '@/config/business';
import { zonedToday } from '@/features/dashboard/period';
import { getExpenseById } from '@/features/expenses/queries';
import { getCampaignOptions } from '@/features/campaigns/queries';
import ExpenseForm from '@/features/expenses/components/admin/expense-form';

export const metadata: Metadata = {
  title: 'Edit expense',
};

const EditExpensePage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;
  const [expense, campaigns] = await Promise.all([
    getExpenseById(id),
    getCampaignOptions(),
  ]);
  if (!expense) return notFound();

  return (
    <div className='mx-auto max-w-3xl space-y-8'>
      <h1 className='h2-bold'>Edit expense</h1>
      <ExpenseForm
        expense={expense}
        campaigns={campaigns}
        today={zonedToday(new Date(), businessConfig.timeZone)}
      />
    </div>
  );
};

export default EditExpensePage;
