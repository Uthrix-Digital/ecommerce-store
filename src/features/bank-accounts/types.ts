import { z } from 'zod';
import { insertBankAccountSchema } from '@/features/bank-accounts/schemas';

export type BankAccountInput = z.input<typeof insertBankAccountSchema>;

export type BankAccount = z.infer<typeof insertBankAccountSchema> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

// What customers see: no admin-only fields
export type BankAccountDetails = Pick<
  BankAccount,
  'id' | 'bankName' | 'branch' | 'accountName' | 'accountNumber'
>;
