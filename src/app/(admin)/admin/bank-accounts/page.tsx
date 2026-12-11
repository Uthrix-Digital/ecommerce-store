import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';
import { getAllBankAccounts } from '@/features/bank-accounts/queries';
import { deleteBankAccount } from '@/features/bank-accounts/actions';
import BankAccountActiveToggle from '@/features/bank-accounts/components/admin/bank-account-active-toggle';

export const metadata: Metadata = {
  title: 'Bank Accounts',
};

const AdminBankAccountsPage = async () => {
  await requireAdmin();

  const accounts = await getAllBankAccounts();
  const activeCount = accounts.filter((a) => a.isActive).length;

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Bank accounts</h1>
          <p className='text-sm text-muted-foreground'>
            {activeCount === 0
              ? 'No active accounts: customers can’t choose bank transfer at checkout.'
              : `${activeCount} ${activeCount === 1 ? 'account is' : 'accounts are'} shown to customers who pay by bank transfer.`}
          </p>
        </div>
        <Button
          render={<Link href='/admin/bank-accounts/create' />}
          nativeButton={false}
        >
          Add account
        </Button>
      </div>

      {accounts.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>BANK</TableHead>
              <TableHead>BRANCH</TableHead>
              <TableHead>ACCOUNT NAME</TableHead>
              <TableHead>ACCOUNT NUMBER</TableHead>
              <TableHead>POSITION</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[200px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell className='font-medium'>
                  {account.bankName}
                </TableCell>
                <TableCell className='text-muted-foreground'>
                  {account.branch ?? '—'}
                </TableCell>
                <TableCell>{account.accountName}</TableCell>
                <TableCell className='font-mono'>
                  {account.accountNumber}
                </TableCell>
                <TableCell>{account.position}</TableCell>
                <TableCell>
                  {account.isActive ? (
                    <Badge>Active</Badge>
                  ) : (
                    <Badge variant='secondary'>Hidden</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button
                      render={
                        <Link href={`/admin/bank-accounts/${account.id}`} />
                      }
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    <BankAccountActiveToggle
                      id={account.id}
                      isActive={account.isActive}
                    />
                    <DeleteDialog id={account.id} action={deleteBankAccount} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default AdminBankAccountsPage;
