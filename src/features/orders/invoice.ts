// Invoice numbers for orders entered in the admin: PREFIX-YYMM-NNN, numbered
// from 001 each month by the order's date, like the old spreadsheet.

// '2026-12-03' → 'TFCM-2612-'
export function invoicePeriodPrefix(prefix: string, orderDate: string) {
  return `${prefix}-${orderDate.slice(2, 4)}${orderDate.slice(5, 7)}-`;
}

export function formatInvoiceNumber(
  prefix: string,
  orderDate: string,
  sequence: number
) {
  return `${invoicePeriodPrefix(prefix, orderDate)}${String(sequence).padStart(3, '0')}`;
}

// The next sequence after the month's highest invoice number (or 1)
export function nextInvoiceSequence(
  existing: readonly string[],
  periodPrefix: string
) {
  const used = existing
    .filter((number) => number.startsWith(periodPrefix))
    .map((number) => Number(number.slice(periodPrefix.length)))
    .filter((n) => Number.isInteger(n) && n > 0);
  return used.length === 0 ? 1 : Math.max(...used) + 1;
}
