// Where the business runs. Reports group sales by calendar day, week and
// month in this time zone, so an order paid at 11 pm in Colombo counts on
// that day, not on the next UTC day.
export const businessConfig = {
  timeZone: 'Asia/Colombo',
  // Orders entered in the admin get an invoice number PREFIX-YYMM-NNN
  // (TFCM-2612-004: the 4th of December 2026), as in the old spreadsheet
  invoicePrefix: 'TFCM',
  // Return on ad spend (revenue ÷ spend) at which a Meta campaign is marked
  // "Scale it" on /admin/campaigns
  targetRoas: 3,
} as const;
