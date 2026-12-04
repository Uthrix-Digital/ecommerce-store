import { BankAccountInput } from '@/features/bank-accounts/types';

export const bankAccountDefaultValues: BankAccountInput = {
  bankName: '',
  branch: '',
  accountName: '',
  accountNumber: '',
  position: 0,
  isActive: true,
};
