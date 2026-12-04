import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import BankAccountForm from '@/features/bank-accounts/components/admin/bank-account-form';

export const metadata: Metadata = {
  title: 'Add Bank Account',
};

const CreateBankAccountPage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-3xl space-y-8'>
      <h1 className='h2-bold'>Add bank account</h1>
      <BankAccountForm />
    </div>
  );
};

export default CreateBankAccountPage;
