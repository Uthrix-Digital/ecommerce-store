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

export type MonthlyReportRow = {
  month: string; // 'YYYY-MM-01'
  orders: number;
  units: number;
  revenue: string;
  deliveryCharges: string;
};

// Work waiting on the team right now, whatever the period
export type ActionQueue = {
  awaitingPayment: { count: number; value: string };
  awaitingTransfer: number;
  toDeliver: { count: number; value: string };
};
