import { describe, expect, it } from '@jest/globals';
import {
  formatInvoiceNumber,
  invoicePeriodPrefix,
  nextInvoiceSequence,
} from '@/features/orders/invoice';

describe('invoice numbers', () => {
  it('formats PREFIX-YYMM-NNN', () => {
    expect(formatInvoiceNumber('TFCM', '2026-02-23', 1)).toBe('TFCM-2602-001');
    expect(formatInvoiceNumber('TFCM', '2026-12-03', 42)).toBe('TFCM-2612-042');
    expect(formatInvoiceNumber('TFCM', '2026-12-03', 1234)).toBe(
      'TFCM-2612-1234'
    );
  });

  it('numbers from 1 each month, after the highest used', () => {
    const prefix = invoicePeriodPrefix('TFCM', '2026-12-10');
    expect(nextInvoiceSequence([], prefix)).toBe(1);
    expect(
      nextInvoiceSequence(
        ['TFCM-2612-001', 'TFCM-2612-007', 'TFCM-2611-020', 'junk'],
        prefix
      )
    ).toBe(8);
  });
});
