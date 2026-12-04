import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getBankAccountById } from '@/features/bank-accounts/queries';
import BankAccountForm from '@/features/bank-accounts/components/admin/bank-account-form';

export const metadata: Metadata = {
  title: 'Edit Bank Account',
};

const EditBankAccountPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  await requireAdmin();

  const { id } = await props.params;
  const account = await getBankAccountById(id);
  if (!account) return notFound();

  return (
    <div className='mx-auto max-w-3xl space-y-8'>
      <h1 className='h2-bold'>Edit bank account</h1>
      <BankAccountForm account={account} />
    </div>
  );
};

export default EditBankAccountPage;
