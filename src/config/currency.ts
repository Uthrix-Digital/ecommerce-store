// The store's single currency. Every price in the DB is stored in it, and
// formatCurrency (lib/utils/format.ts) renders it. To change currency, change
// it here (and convert the stored prices): nothing else names the currency.
export const currencyConfig = {
  code: 'LKR',
  // Same locale on server and client, so server-rendered prices hydrate
  // without a mismatch.
  locale: 'en-LK',
  // 'narrowSymbol' → "Rs 1,250.00"; 'code' would give "LKR 1,250.00".
  display: 'narrowSymbol',
} as const satisfies {
  code: string;
  locale: string;
  display: Intl.NumberFormatOptions['currencyDisplay'];
};
