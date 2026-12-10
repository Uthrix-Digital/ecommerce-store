import { describe, expect, it } from '@jest/globals';
import {
  campaignKey,
  groupOrderRows,
  mapDeliveryType,
  mapExpenseCategory,
  mapPaymentMethod,
  mapSource,
  matchEnum,
  planExpense,
  planOrder,
  splitAddress,
  tidyCampaignName,
  TrackerOrderRow,
} from '@/features/tracker-import/mapping';

// Made-up rows only: the real workbook holds customer data
const row = (change: Partial<TrackerOrderRow> = {}): TrackerOrderRow => ({
  sheet: 'Mar',
  row: 6,
  no: 1,
  date: '2026-03-06',
  customerName: 'Test Customer',
  mobile: '0771234567',
  address: '1, Test Road, Colombo 3',
  item: 'Cot Mobile',
  size: '8 inch',
  color: 'pink and green',
  qty: 1,
  unitPrice: 3000,
  advance: 1850,
  deliveryCharge: 300,
  paymentStatus: 'Paid',
  deliveryStatus: 'Delivered',
  deliveryType: 'Fardar (COD)',
  paymentMethod: 'Cash and Online',
  source: 'WhatsApp',
  campaign: 'TINYFELTS | CONVERSION | MAR | 2026',
  updatedBy: '',
  notes: '',
  ...change,
});

describe('value maps', () => {
  it('maps the dropdown values', () => {
    expect(mapSource('Instagram')).toBe('INSTAGRAM');
    expect(mapSource('Walk-in / Referral')).toBe('WALK_IN');
    expect(mapSource('')).toBe('OTHER');
    expect(mapDeliveryType('Fardar (COD)')).toBe('COURIER_COD');
    expect(mapDeliveryType('By Us')).toBe('OWN_DELIVERY');
    expect(mapDeliveryType('')).toBeNull();
    expect(mapPaymentMethod('Online Transfer')).toEqual({
      method: 'BankTransfer',
      mixed: false,
    });
    expect(mapPaymentMethod('COD & Online Transfer')).toEqual({
      method: 'CashOnDelivery',
      mixed: true,
    });
    expect(mapExpenseCategory('Felt & Materials')).toBe('MATERIALS');
    expect(mapExpenseCategory('Meta Ads')).toBe('META_ADS');
  });

  it('matches campaign names typed with uneven spacing', () => {
    expect(campaignKey('TINYFELTS | FEB| 2026')).toBe(
      campaignKey('TINYFELTS | FEB | 2026')
    );
    expect(tidyCampaignName('TINYFELTS | FEB|  2026 ')).toBe(
      'TINYFELTS | FEB | 2026'
    );
  });

  it('splits the city off an address', () => {
    expect(splitAddress('1, Test Road, Colombo 3')).toEqual({
      streetAddress: '1, Test Road',
      city: 'Colombo 3',
    });
    expect(splitAddress('Somewhere')).toEqual({
      streetAddress: 'Somewhere',
      city: '',
    });
  });
});

describe('orders', () => {
  it('groups item rows of the same order', () => {
    const groups = groupOrderRows([
      row(),
      row({ row: 7, item: 'Name Banner' }),
      row({ row: 8, no: 2, customerName: 'Someone Else' }),
    ]);
    expect(groups.map((g) => g.length)).toEqual([2, 1]);
  });

  it('plans a paid, delivered order', () => {
    const { order, issues } = planOrder([row()], 'TFCM');
    expect(issues).toEqual([]);
    expect(order).toMatchObject({
      invoiceNumber: 'TFCM-2603-001',
      status: 'DELIVERED',
      source: 'WHATSAPP',
      phone: '+94771234567',
      itemsPrice: 3000,
      shippingPrice: 300,
      totalPrice: 3300,
      deliveryMethod: 'COURIER_COD',
      paymentMethod: 'CashOnDelivery',
      city: 'Colombo 3',
      notes: 'Sheet payment: Cash and Online',
    });
  });

  it('keeps an advance-only order open with its balance', () => {
    const { order } = planOrder(
      [
        row({
          paymentStatus: 'Advance',
          deliveryStatus: 'Ready',
          advance: 500,
        }),
      ],
      'TFCM'
    );
    expect(order).toMatchObject({
      status: 'PENDING',
      fulfilment: 'READY',
      advancePaid: 500,
    });
  });

  it('flags delivered orders that were never marked paid', () => {
    const { order, issues } = planOrder(
      [row({ paymentStatus: 'Advance' })],
      'TFCM'
    );
    expect(order?.status).toBe('PENDING');
    expect(order?.fulfilment).toBe('SHIPPED');
    expect(issues[0].message).toMatch(/not marked paid/);
  });

  it('skips rows without a date and reports gaps', () => {
    expect(planOrder([row({ date: null })], 'TFCM').order).toBeNull();
    const { issues } = planOrder(
      [
        row({
          paymentStatus: '',
          deliveryStatus: '',
          unitPrice: 0,
          advance: 0,
        }),
      ],
      'TFCM'
    );
    expect(issues.map((i) => i.message)).toEqual([
      '"Cot Mobile" has no unit price',
      'no payment status: imported as not paid',
      'no delivery status: imported as new',
    ]);
  });
});

describe('expenses and enums', () => {
  it('matches dropdown labels to enum values', () => {
    expect(matchEnum('All Meta', ['FACEBOOK', 'ALL_META'] as const)).toBe(
      'ALL_META'
    );
    expect(matchEnum('Carousel', ['IMAGE', 'CAROUSEL'] as const)).toBe(
      'CAROUSEL'
    );
    expect(matchEnum('', ['IMAGE'] as const)).toBeNull();
  });

  const expenseRow = {
    row: 6,
    date: '2026-02-21',
    category: 'Meta Ads',
    campaign: 'TINYFELTS | FEB | 2026',
    description: 'Boost',
    amount: 621.456,
    updatedBy: 'Staff',
  };

  it('plans an ads expense linked to its campaign', () => {
    expect(planExpense(expenseRow).expense).toEqual({
      spentOn: '2026-02-21',
      category: 'META_ADS',
      campaign: 'TINYFELTS | FEB | 2026',
      description: 'Boost (entered by Staff)',
      amount: 621.46,
      rows: 'Expenses row 6',
    });
  });

  it('links campaigns only to ads expenses and skips empty rows', () => {
    const felt = planExpense({ ...expenseRow, category: 'Felt & Materials' });
    expect(felt.expense?.campaign).toBeNull();
    expect(felt.issues).toHaveLength(1);
    expect(planExpense({ ...expenseRow, amount: 0 }).expense).toBeNull();
  });
});

describe('phone numbers', () => {
  it('keeps the first of several numbers and notes the rest', () => {
    const { order, issues } = planOrder(
      [row({ mobile: '0771234567 / 0712345678', paymentMethod: 'COD' })],
      'TFCM'
    );
    expect(issues).toEqual([]);
    expect(order?.phone).toBe('+94771234567');
    expect(order?.notes).toBe('Also: 0712345678');
  });
});
