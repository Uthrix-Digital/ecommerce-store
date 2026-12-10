import type { OrderSource } from '@/features/orders/channels';

// What the admin dashboard queries return. Money is a decimal string, as
// everywhere else in the app; counts are numbers.

export type SalesTotals = {
  orders: number;
  units: number;
  // Item sales (qty × price), not counting delivery charges
  revenue: string;
  deliveryCharges: string;
  customers: number;
};

export type KpiSet = {
  current: SalesTotals;
  previous: SalesTotals;
  // Everything logged on /admin/expenses
  expenses: { current: string; previous: string };
  newCustomers: { current: number; previous: number };
  cancelled: { current: number; previous: number };
  placed: { current: number; previous: number };
  buyers: { firstTime: number; returning: number };
};

export type TrendPoint = {
  bucket: string;
  label: string;
  revenue: number;
  orders: number;
};

export type ProductPerformance = {
  productId: string;
  name: string;
  units: number;
  revenue: string;
  share: number;
};

export type CategoryPerformance = {
  categoryId: string;
  name: string;
  units: number;
  revenue: string;
  share: number;
};

export type PaymentMethodBreakdown = {
  method: string;
  orders: number;
  revenue: string;
  share: number;
};

export type SourceBreakdown = {
  source: OrderSource;
  orders: number;
  revenue: string;
  share: number;
};

export type MonthlyReportRow = {
  month: string; // 'YYYY-MM-01'
  orders: number;
  units: number;
  revenue: string;
  deliveryCharges: string;
  expenses: string;
};

// Work waiting on the team right now, whatever the period
export type ActionQueue = {
  // value: order totals; balance: what is still owed after advances
  awaitingPayment: { count: number; value: string; balance: string };
  awaitingTransfer: number;
  toDeliver: { count: number; value: string };
};
