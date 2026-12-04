import { z } from 'zod';

// A bank account customers pay into with "Bank transfer" (/admin/bank-accounts)
export const insertBankAccountSchema = z.object({
  bankName: z
    .string()
    .trim()
    .min(2, 'Bank name must be at least 2 characters')
    .max(100),
  // Optional: empty means none
  branch: z
    .string()
    .trim()
    .max(100)
    .nullable()
    .transform((value) => value || null),
  accountName: z
    .string()
    .trim()
    .min(2, 'Account name must be at least 2 characters')
    .max(100),
  // Digits, letters (IBAN-style), spaces and dashes; spaces are tidied
  accountNumber: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, ' '))
    .pipe(
      z
        .string()
        .min(4, 'Account number must be at least 4 characters')
        .max(34, 'Account number must be at most 34 characters')
        .regex(
          /^[0-9A-Za-z][0-9A-Za-z -]*$/,
          'Use only digits, letters, spaces and dashes'
        )
    ),
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateBankAccountSchema = insertBankAccountSchema.extend({
  id: z.string().uuid('Invalid bank account'),
});
