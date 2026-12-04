import 'server-only';

import {
  BANK_TRANSFER,
  PAYMENT_METHODS,
} from '@/features/checkout/payment-methods';
import { hasActiveBankAccount } from '@/features/bank-accounts/queries';

// The payment methods customers can choose right now. Bank transfer needs at
// least one active bank account (/admin/bank-accounts); without one there is
// nowhere to pay, so it is not offered.
export async function getAvailablePaymentMethods() {
  const bankTransfer = await hasActiveBankAccount();
  return PAYMENT_METHODS.filter((m) => m !== BANK_TRANSFER || bankTransfer);
}

export async function isPaymentMethodAvailable(
  method: string | null | undefined
) {
  if (!method) return false;
  return (await getAvailablePaymentMethods()).includes(method);
}
