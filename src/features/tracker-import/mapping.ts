// Turns rows of the old "Orders Tracker" spreadsheet into the app's orders,
// expenses and campaigns. Pure (no database, no file IO), so it is tested on
// made-up rows; scripts/import-orders-tracker.ts reads the workbook and
// writes what this plans.
import type {
  DeliveryMethod,
  ExpenseCategory,
  FulfilmentStage,
  OrderSource,
  OrderStatus,
} from '@prisma/client';
import { normalizePhone } from '@/lib/phone';
import { round2 } from '@/lib/utils/format';
import { formatInvoiceNumber } from '@/features/orders/invoice';
import {
  CASH_ON_DELIVERY,
  BANK_TRANSFER,
} from '@/features/checkout/payment-methods';

// One filled row of a month tab (one order, or one item of an order)
export type TrackerOrderRow = {
  sheet: string;
  row: number;
  no: number | null; // the tab's running order number (column A)
  date: string | null; // 'YYYY-MM-DD'
  customerName: string;
  mobile: string;
  address: string;
  item: string;
  size: string;
  color: string;
  qty: number;
  unitPrice: number;
  advance: number;
  deliveryCharge: number;
  paymentStatus: string;
  deliveryStatus: string;
  deliveryType: string;
  paymentMethod: string;
  source: string;
  campaign: string;
  updatedBy: string;
  notes: string;
};

export type Issue = { where: string; message: string };

const key = (value: string) => value.trim().toLowerCase();

// --- value maps (the spreadsheet's dropdown lists) -------------------------

export function mapSource(value: string): OrderSource {
  switch (key(value)) {
    case 'whatsapp':
      return 'WHATSAPP';
    case 'instagram':
      return 'INSTAGRAM';
    case 'messenger':
      return 'MESSENGER';
    case 'facebook':
      return 'FACEBOOK';
    case 'walk-in / referral':
    case 'walk-in':
    case 'referral':
      return 'WALK_IN';
    default:
      return 'OTHER';
  }
}

export function mapDeliveryType(value: string): DeliveryMethod | null {
  const v = key(value);
  if (!v) return null;
  if (v === 'by us') return 'OWN_DELIVERY';
  if (v.includes('cod')) return 'COURIER_COD';
  if (v.includes('courier')) return 'COURIER';
  if (v.includes('pick')) return 'PICKUP';
  return null;
}

// The sheet's delivery status: Delivered is an order status, the rest are
// stages of an open order
export function mapDeliveryStatus(value: string): {
  delivered: boolean;
  fulfilment: FulfilmentStage;
} {
  switch (key(value)) {
    case 'delivered':
      return { delivered: true, fulfilment: 'NEW' };
    case 'ready':
      return { delivered: false, fulfilment: 'READY' };
    case 'courier':
      return { delivered: false, fulfilment: 'SHIPPED' };
    case 'pick up':
      return { delivered: false, fulfilment: 'AWAITING_PICKUP' };
    case 'not delivered':
      return { delivered: false, fulfilment: 'FAILED_DELIVERY' };
    default:
      return { delivered: false, fulfilment: 'NEW' };
  }
}

// The app takes cash on delivery or bank transfer. A mix (advance by
// transfer, rest in cash) is cash on delivery with the advance recorded.
export function mapPaymentMethod(value: string): {
  method: string;
  mixed: boolean;
} {
  const v = key(value);
  const online = v.includes('online') || v.includes('transfer');
  const cash = v.includes('cod') || v.includes('cash');
  if (online && !cash) return { method: BANK_TRANSFER, mixed: false };
  return { method: CASH_ON_DELIVERY, mixed: online && cash };
}

export function mapExpenseCategory(value: string): ExpenseCategory {
  const v = key(value);
  if (v.includes('meta')) return 'META_ADS';
  if (v.includes('felt') || v.includes('material')) return 'MATERIALS';
  if (v.includes('packag')) return 'PACKAGING';
  if (v.includes('courier') || v.includes('deliver')) return 'DELIVERY';
  if (v.includes('tool') || v.includes('equipment')) return 'TOOLS';
  if (v.includes('setup') || v.includes('investment')) return 'SETUP';
  return 'OTHER';
}

// Campaign names were typed by hand with uneven spaces around the pipes
// ("FEB| 2026" vs "FEB | 2026"); compare them on letters and digits only
export const campaignKey = (name: string) =>
  name.toUpperCase().replace(/[^A-Z0-9]/g, '');

// tidy display form: single spaces around pipes
export const tidyCampaignName = (name: string) =>
  name
    .split('|')
    .map((part) => part.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .join(' | ');

// --- orders ----------------------------------------------------------------

export type PlannedOrder = {
  invoiceNumber: string;
  date: string;
  source: OrderSource;
  customerName: string;
  phone: string | null;
  streetAddress: string;
  city: string;
  items: {
    item: string;
    size: string | null;
    color: string | null;
    qty: number;
    price: number;
  }[];
  itemsPrice: number;
  shippingPrice: number;
  totalPrice: number;
  advancePaid: number;
  status: OrderStatus;
  fulfilment: FulfilmentStage;
  deliveryMethod: DeliveryMethod | null;
  paymentMethod: string;
  campaign: string | null;
  notes: string | null;
  rows: string; // where it came from, for the report
};

// "71, Main Rd, Negombo" → street "71, Main Rd", city "Negombo"
export function splitAddress(address: string) {
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 2) return { streetAddress: address.trim(), city: '' };
  return {
    streetAddress: parts.slice(0, -1).join(', '),
    city: parts[parts.length - 1],
  };
}

// The sheet allowed one row per item: a row with the same date, name and
// mobile as the row above it is another item of the same order
export function groupOrderRows(rows: TrackerOrderRow[]) {
  const groups: TrackerOrderRow[][] = [];
  for (const row of rows) {
    const last = groups[groups.length - 1]?.[0];
    const sameOrder =
      last &&
      last.sheet === row.sheet &&
      last.date === row.date &&
      key(last.customerName) === key(row.customerName) &&
      key(last.mobile) === key(row.mobile);
    if (sameOrder) groups[groups.length - 1].push(row);
    else groups.push([row]);
  }
  return groups;
}

export function planOrder(
  rows: TrackerOrderRow[],
  invoicePrefix: string
): { order: PlannedOrder | null; issues: Issue[] } {
  const first = rows[0];
  const where = `${first.sheet} row ${rows.map((r) => r.row).join('+')}`;
  const issues: Issue[] = [];
  const warn = (message: string) => issues.push({ where, message });

  if (!first.date) {
    warn('no date: skipped');
    return { order: null, issues };
  }
  if (!first.customerName.trim()) warn('no customer name');

  const items = rows.map((row) => {
    if (!(row.qty > 0)) warn(`"${row.item}" has no quantity: counted as 1`);
    if (!(row.unitPrice > 0)) warn(`"${row.item}" has no unit price`);
    return {
      item: row.item.trim(),
      size: row.size.trim() || null,
      color: row.color.trim() || null,
      qty: row.qty > 0 ? Math.round(row.qty) : 1,
      price: round2(row.unitPrice || 0),
    };
  });

  const itemsPrice = round2(items.reduce((s, i) => s + i.qty * i.price, 0));
  // Advance and delivery charge are typed once per order, on any of its rows
  const advance = round2(Math.max(...rows.map((r) => r.advance || 0)));
  const shippingPrice = round2(
    Math.max(...rows.map((r) => r.deliveryCharge || 0))
  );
  const totalPrice = round2(itemsPrice + shippingPrice);

  // "077…/071…": the first number is the order's, the rest go in the notes
  const [mainMobile = '', ...otherMobiles] = first.mobile
    .split(/[/,;&]| or /i)
    .map((m) => m.trim())
    .filter(Boolean);
  const phone = mainMobile ? normalizePhone(mainMobile) : null;
  if (mainMobile && !phone) {
    warn("mobile number isn't a phone number: left off");
  }

  const paid = key(first.paymentStatus) === 'paid';
  const delivery = mapDeliveryStatus(first.deliveryStatus);
  const payment = mapPaymentMethod(first.paymentMethod);
  if (!first.paymentStatus.trim())
    warn('no payment status: imported as not paid');
  if (!first.deliveryStatus.trim()) warn('no delivery status: imported as new');

  const status: OrderStatus = paid
    ? delivery.delivered
      ? 'DELIVERED'
      : 'PAID'
    : 'PENDING';
  let fulfilment = delivery.fulfilment;
  const notes: string[] = [];
  if (!paid && delivery.delivered) {
    // Delivered but the balance wasn't marked paid (e.g. courier COD still
    // to be settled): keep it open so the balance shows as owed
    warn('delivered but not marked paid: imported as unpaid, with courier');
    fulfilment = 'SHIPPED';
    notes.push('Sheet: delivered, balance not marked paid');
  }
  if (otherMobiles.length) notes.push(`Also: ${otherMobiles.join(', ')}`);
  if (payment.mixed) notes.push(`Sheet payment: ${first.paymentMethod.trim()}`);
  if (first.updatedBy.trim())
    notes.push(`Entered by ${first.updatedBy.trim()}`);
  if (first.notes.trim()) notes.push(first.notes.trim());
  if (advance > totalPrice) {
    warn(`advance ${advance} is more than the total ${totalPrice}`);
  }

  const { streetAddress, city } = splitAddress(first.address);
  const no = first.no ?? first.row - 5;

  return {
    order: {
      invoiceNumber: formatInvoiceNumber(invoicePrefix, first.date, no),
      date: first.date,
      source: mapSource(first.source),
      customerName: first.customerName.trim() || 'Unknown customer',
      phone,
      streetAddress,
      city,
      items,
      itemsPrice,
      shippingPrice,
      totalPrice,
      advancePaid:
        status === 'PENDING' ? Math.min(advance, totalPrice) : advance,
      status,
      fulfilment,
      deliveryMethod: mapDeliveryType(first.deliveryType),
      paymentMethod: payment.method,
      campaign: first.campaign.trim() || null,
      notes: notes.length ? notes.join('. ') : null,
      rows: where,
    },
    issues,
  };
}

// Matches a dropdown value ("All Meta", "Carousel") to an enum value
// (ALL_META, CAROUSEL) on letters and digits only
export function matchEnum<T extends string>(
  value: string,
  values: readonly T[]
): T | null {
  const wanted = campaignKey(value);
  if (!wanted) return null;
  return values.find((v) => campaignKey(v) === wanted) ?? null;
}

// --- expenses --------------------------------------------------------------

export type TrackerExpenseRow = {
  row: number;
  date: string | null;
  category: string;
  campaign: string;
  description: string;
  amount: number;
  updatedBy: string;
};

export type PlannedExpense = {
  spentOn: string;
  category: ExpenseCategory;
  campaign: string | null;
  description: string;
  amount: number;
  rows: string;
};

export function planExpense(row: TrackerExpenseRow): {
  expense: PlannedExpense | null;
  issues: Issue[];
} {
  const where = `Expenses row ${row.row}`;
  const issues: Issue[] = [];
  if (!row.date || !(row.amount > 0)) {
    issues.push({ where, message: 'no date or amount: skipped' });
    return { expense: null, issues };
  }
  const category = mapExpenseCategory(row.category);
  const campaign = row.campaign.trim();
  if (campaign && category !== 'META_ADS') {
    issues.push({ where, message: 'campaign on a non-ads expense: left off' });
  }
  const description = [
    row.description.trim() || row.category.trim() || 'Expense',
    row.updatedBy.trim() && `(entered by ${row.updatedBy.trim()})`,
  ]
    .filter(Boolean)
    .join(' ');
  return {
    expense: {
      spentOn: row.date,
      category,
      campaign: category === 'META_ADS' && campaign ? campaign : null,
      description: description.slice(0, 500),
      amount: round2(row.amount),
      rows: where,
    },
    issues,
  };
}
