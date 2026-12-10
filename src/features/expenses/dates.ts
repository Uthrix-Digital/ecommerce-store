// Expense.spentOn is a Postgres DATE: Prisma reads and writes it as a Date at
// UTC midnight. These convert to and from the 'YYYY-MM-DD' calendar dates the
// app uses (features/dashboard/period.ts).

export const toDbDate = (date: string) => new Date(`${date}T00:00:00Z`);

export const fromDbDate = (date: Date) => date.toISOString().slice(0, 10);
