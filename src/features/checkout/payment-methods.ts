// The store only takes cash on delivery. This list is fixed in code, not read
// from env: a payment method only works if the order flow handles it.
export const PAYMENT_METHODS: string[] = ['CashOnDelivery'];

export const DEFAULT_PAYMENT_METHOD = 'CashOnDelivery';

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CashOnDelivery: 'Cash on delivery',
};

// Older orders may have been placed with a method the store no longer offers,
// so fall back to the stored value.
export const paymentMethodLabel = (method: string) =>
  PAYMENT_METHOD_LABELS[method] ?? method;
