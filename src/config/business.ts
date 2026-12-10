// Where the business runs. Reports group sales by calendar day, week and
// month in this time zone, so an order paid at 11 pm in Colombo counts on
// that day, not on the next UTC day.
export const businessConfig = {
  timeZone: 'Asia/Colombo',
} as const;
