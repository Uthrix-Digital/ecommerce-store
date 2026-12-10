import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import { businessConfig } from '@/config/business';
import { zonedToday } from '@/features/dashboard/period';
import { getCampaignOptions } from '@/features/campaigns/queries';
import ExpenseForm from '@/features/expenses/components/admin/expense-form';

export const metadata: Metadata = {
  title: 'Add expense',
};

const CreateExpensePage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-3xl space-y-8'>
      <h1 className='h2-bold'>Add expense</h1>
      <ExpenseForm
        campaigns={await getCampaignOptions()}
        today={zonedToday(new Date(), businessConfig.timeZone)}
      />
    </div>
  );
};

export default CreateExpensePage;
