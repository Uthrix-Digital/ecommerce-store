// Imports the old "Orders Tracker" Excel workbook (month tabs, Expenses,
// Campaigns) into the database, so the admin dashboard shows the year's
// history. The mapping rules are in src/features/tracker-import/mapping.ts.
//
//   npm run import:tracker -- <workbook.xlsx>           dry run: report only
//   npm run import:tracker -- <workbook.xlsx> --apply   write to the database
//   --map "Sheet item=product-slug"   match a sheet item to a product (repeatable)
//
// It writes to the database in DATABASE_URL (.env). Back it up first, and
// run it against a database you are happy to change.
//
// Safe to run again: orders are skipped when their invoice number exists,
// campaigns are matched by name, and an expense is skipped when one with the
// same date, category, amount and description exists.
//
// Historical orders are written with their final status and dates directly,
// not through transitionOrderStatus: the year's stock was already taken in
// real life, so the import must not change Product.stock or send receipts.
import ExcelJS from 'exceljs';
import { PrismaClient } from '@prisma/client';
import { businessConfig } from '@/config/business';
import { zonedMidnight } from '@/features/dashboard/period';
import { toDbDate } from '@/features/expenses/dates';
import {
  AD_FORMATS,
  CAMPAIGN_OBJECTIVES,
  CAMPAIGN_PLATFORMS,
  CAMPAIGN_STATUSES,
} from '@/features/campaigns/constants';
import {
  campaignKey,
  groupOrderRows,
  Issue,
  matchEnum,
  PlannedExpense,
  PlannedOrder,
  planExpense,
  planOrder,
  tidyCampaignName,
  TrackerOrderRow,
} from '@/features/tracker-import/mapping';

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const FIRST_ORDER_ROW = 6;
const FIRST_EXPENSE_ROW = 6;
const FIRST_CAMPAIGN_ROW = 7;

// --- reading cells ---------------------------------------------------------

type Cell = ExcelJS.CellValue;

function plain(value: Cell): unknown {
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    if ('result' in value) return plain(value.result as Cell);
    if ('formula' in value || 'sharedFormula' in value) return null;
    if ('richText' in value) return value.richText.map((t) => t.text).join('');
    if ('text' in value) return value.text;
    if ('error' in value) return null;
  }
  return value;
}

const text = (value: Cell) => {
  const v = plain(value);
  return v == null ? '' : String(v).trim();
};

const num = (value: Cell) => {
  const v = plain(value);
  if (typeof v === 'number') return v;
  const n = Number(String(v ?? '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

// Excel dates arrive as UTC midnight of the typed day
const day = (value: Cell) => {
  const v = plain(value);
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    return v.toISOString().slice(0, 10);
  }
  const s = String(v ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};

const intOrNull = (value: Cell) => {
  const n = num(value);
  return n > 0 ? Math.round(n) : null;
};

// --- the workbook ----------------------------------------------------------

function readOrderRows(wb: ExcelJS.Workbook) {
  const rows: TrackerOrderRow[] = [];
  for (const sheet of MONTHS) {
    const ws = wb.getWorksheet(sheet);
    if (!ws) continue;
    for (let r = FIRST_ORDER_ROW; r <= ws.rowCount; r++) {
      const c = (i: number) => ws.getRow(r).getCell(i).value;
      // a row counts once anything is typed in it, apart from formulas
      if (!day(c(2)) && !text(c(4)) && !text(c(7))) continue;
      rows.push({
        sheet,
        row: r,
        no: intOrNull(c(1)),
        date: day(c(2)),
        customerName: text(c(4)),
        mobile: text(c(5)),
        address: text(c(6)),
        item: text(c(7)),
        size: text(c(8)),
        color: text(c(9)),
        qty: num(c(10)),
        unitPrice: num(c(11)),
        advance: num(c(13)),
        deliveryCharge: num(c(15)),
        paymentStatus: text(c(16)),
        deliveryStatus: text(c(17)),
        deliveryType: text(c(18)),
        paymentMethod: text(c(19)),
        source: text(c(20)),
        campaign: text(c(21)),
        updatedBy: text(c(22)),
        notes: text(c(23)),
      });
    }
  }
  return rows;
}

function readExpenses(wb: ExcelJS.Workbook) {
  const ws = wb.getWorksheet('Expenses');
  const planned: PlannedExpense[] = [];
  const issues: Issue[] = [];
  if (!ws) return { planned, issues };
  for (let r = FIRST_EXPENSE_ROW; r <= ws.rowCount; r++) {
    const c = (i: number) => ws.getRow(r).getCell(i).value;
    if (!day(c(1)) && !text(c(3)) && !num(c(6))) continue;
    const result = planExpense({
      row: r,
      date: day(c(1)),
      category: text(c(3)),
      campaign: text(c(4)),
      description: text(c(5)),
      amount: num(c(6)),
      updatedBy: text(c(7)),
    });
    if (result.expense) planned.push(result.expense);
    issues.push(...result.issues);
  }
  return { planned, issues };
}

type PlannedCampaign = {
  name: string;
  objective: ReturnType<typeof matchEnum<(typeof CAMPAIGN_OBJECTIVES)[number]>>;
  platform: ReturnType<typeof matchEnum<(typeof CAMPAIGN_PLATFORMS)[number]>>;
  adFormat: ReturnType<typeof matchEnum<(typeof AD_FORMATS)[number]>>;
  status: (typeof CAMPAIGN_STATUSES)[number];
  product: string;
  startDate: string | null;
  endDate: string | null;
  audience: string | null;
  reach: number;
  impressions: number;
  linkClicks: number;
  conversations: number;
};

function readCampaigns(wb: ExcelJS.Workbook) {
  const ws = wb.getWorksheet('Campaigns');
  const planned: PlannedCampaign[] = [];
  if (!ws) return planned;
  for (let r = FIRST_CAMPAIGN_ROW; r <= ws.rowCount; r++) {
    const c = (i: number) => ws.getRow(r).getCell(i).value;
    const name = tidyCampaignName(text(c(1)));
    if (!name) continue;
    planned.push({
      name,
      objective: matchEnum(text(c(2)), CAMPAIGN_OBJECTIVES),
      platform: matchEnum(text(c(3)), CAMPAIGN_PLATFORMS),
      adFormat: matchEnum(text(c(5)), AD_FORMATS),
      status: matchEnum(text(c(8)), CAMPAIGN_STATUSES) ?? 'ENDED',
      product: text(c(4)),
      startDate: day(c(6)),
      endDate: day(c(7)),
      audience: text(c(9)) || null,
      reach: Math.round(num(c(10))),
      impressions: Math.round(num(c(11))),
      linkClicks: Math.round(num(c(12))),
      conversations: Math.round(num(c(13))),
    });
  }
  return planned;
}

function readSetting(wb: ExcelJS.Workbook, label: string) {
  const ws = wb.getWorksheet('Settings');
  if (!ws) return '';
  for (let r = 1; r <= ws.rowCount; r++) {
    if (text(ws.getRow(r).getCell(2).value).toLowerCase() === label) {
      return text(ws.getRow(r).getCell(3).value);
    }
  }
  return '';
}

// --- main ------------------------------------------------------------------

function parseArgs(argv: string[]) {
  const file = argv.find((a) => !a.startsWith('--'));
  const apply = argv.includes('--apply');
  const map = new Map<string, string>();
  argv.forEach((arg, i) => {
    if (arg !== '--map') return;
    const [item, slug] = (argv[i + 1] ?? '').split('=');
    if (item && slug) map.set(campaignKey(item), slug.trim());
  });
  return { file, apply, map };
}

// midday in the business time zone, so the order lands on its own day
const orderInstant = (date: string) =>
  new Date(
    zonedMidnight(date, businessConfig.timeZone).getTime() + 12 * 3600_000
  );

const money = (n: number) => n.toFixed(2);

async function main() {
  const { file, apply, map } = parseArgs(process.argv.slice(2));
  if (!file) {
    console.error(
      'Usage: npm run import:tracker -- <workbook.xlsx> [--apply] [--map "Item=product-slug"]'
    );
    process.exit(1);
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const prefix =
    readSetting(wb, 'invoice prefix') || businessConfig.invoicePrefix;

  const issues: Issue[] = [];
  const orders: PlannedOrder[] = [];
  for (const group of groupOrderRows(readOrderRows(wb))) {
    const result = planOrder(group, prefix);
    if (result.order) orders.push(result.order);
    issues.push(...result.issues);
  }
  const expenses = readExpenses(wb);
  issues.push(...expenses.issues);
  const campaigns = readCampaigns(wb);

  const prisma = new PrismaClient();
  try {
    // products: by --map slug, else by name on letters and digits
    const products = await prisma.product.findMany({
      select: { id: true, name: true, slug: true, images: true },
    });
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    const byName = new Map(products.map((p) => [campaignKey(p.name), p]));
    const findProduct = (item: string) => {
      const mapped = map.get(campaignKey(item));
      return mapped ? bySlug.get(mapped) : byName.get(campaignKey(item));
    };
    const unmatched = new Map<string, number>();
    for (const order of orders) {
      for (const item of order.items) {
        if (!findProduct(item.item)) {
          unmatched.set(item.item, (unmatched.get(item.item) ?? 0) + 1);
        }
      }
    }

    // campaigns named on orders and expenses but missing from the sheet
    const known = new Map(campaigns.map((c) => [campaignKey(c.name), c]));
    for (const name of [
      ...orders.map((o) => o.campaign),
      ...expenses.planned.map((e) => e.campaign),
    ]) {
      if (name && !known.has(campaignKey(name))) {
        const extra: PlannedCampaign = {
          name: tidyCampaignName(name),
          objective: null,
          platform: null,
          adFormat: null,
          status: 'ENDED',
          product: '',
          startDate: null,
          endDate: null,
          audience: null,
          reach: 0,
          impressions: 0,
          linkClicks: 0,
          conversations: 0,
        };
        known.set(campaignKey(name), extra);
        campaigns.push(extra);
      }
    }

    const existingInvoices = new Set(
      (
        await prisma.order.findMany({
          where: { invoiceNumber: { in: orders.map((o) => o.invoiceNumber) } },
          select: { invoiceNumber: true },
        })
      ).map((o) => o.invoiceNumber)
    );
    const newOrders = orders.filter(
      (o) => !existingInvoices.has(o.invoiceNumber)
    );

    // report
    const sum = (ns: number[]) => ns.reduce((s, n) => s + n, 0);
    const sales = orders.filter((o) => o.status !== 'PENDING');
    console.log(`\nWorkbook: ${file}`);
    console.log(
      `Orders: ${orders.length} (${existingInvoices.size} already imported, ${newOrders.length} new)`
    );
    console.log(
      `  paid or delivered: ${sales.length}, item revenue Rs ${money(sum(sales.map((o) => o.itemsPrice)))}, delivery Rs ${money(sum(sales.map((o) => o.shippingPrice)))}`
    );
    console.log(
      `  open: ${orders.length - sales.length}, still owed Rs ${money(sum(orders.filter((o) => o.status === 'PENDING').map((o) => o.totalPrice - o.advancePaid)))}`
    );
    console.log(
      `Expenses: ${expenses.planned.length}, Rs ${money(sum(expenses.planned.map((e) => e.amount)))}`
    );
    console.log(
      `Campaigns: ${campaigns.map((c) => c.name).join(', ') || 'none'}`
    );
    if (issues.length) {
      console.log(`\nCheck these rows (${issues.length}):`);
      for (const i of issues) console.log(`  ${i.where}: ${i.message}`);
    }
    if (unmatched.size) {
      console.log('\nSheet items with no matching product:');
      for (const [item, n] of unmatched) console.log(`  "${item}" (${n} rows)`);
      console.log(
        'Create them in /admin/products, or pass --map "Sheet item=product-slug".'
      );
    }
    if (existingInvoices.size) {
      console.log(
        `\nSkipped invoice numbers already in the database: ${[...existingInvoices].join(', ')}`
      );
    }

    if (!apply) {
      console.log('\nDry run: nothing was written. Add --apply to import.');
      return;
    }
    if (unmatched.size) {
      console.error('\nNot imported: match every item to a product first.');
      process.exitCode = 1;
      return;
    }

    // campaigns
    const campaignIds = new Map<string, string>();
    const stored = await prisma.campaign.findMany({
      select: { id: true, name: true },
    });
    for (const c of stored) campaignIds.set(campaignKey(c.name), c.id);
    let campaignsCreated = 0;
    for (const c of campaigns) {
      if (campaignIds.has(campaignKey(c.name))) continue;
      const created = await prisma.campaign.create({
        data: {
          name: c.name,
          objective: c.objective,
          platform: c.platform,
          adFormat: c.adFormat,
          status: c.status,
          productId: c.product ? (findProduct(c.product)?.id ?? null) : null,
          startDate: c.startDate ? toDbDate(c.startDate) : null,
          endDate: c.endDate ? toDbDate(c.endDate) : null,
          audience: c.audience,
          reach: c.reach,
          impressions: c.impressions,
          linkClicks: c.linkClicks,
          conversations: c.conversations,
        },
        select: { id: true },
      });
      campaignIds.set(campaignKey(c.name), created.id);
      campaignsCreated++;
    }
    const campaignId = (name: string | null) =>
      name ? (campaignIds.get(campaignKey(name)) ?? null) : null;

    // expenses
    let expensesCreated = 0;
    for (const e of expenses.planned) {
      const data = {
        spentOn: toDbDate(e.spentOn),
        category: e.category,
        description: e.description,
        amount: money(e.amount),
      };
      if (
        await prisma.expense.findFirst({ where: data, select: { id: true } })
      ) {
        continue;
      }
      await prisma.expense.create({
        data: { ...data, campaignId: campaignId(e.campaign) },
      });
      expensesCreated++;
    }

    // orders: a customer account is linked when exactly one has the phone
    for (const o of newOrders) {
      const users = o.phone
        ? await prisma.user.findMany({
            where: { phoneNumber: o.phone },
            select: { id: true },
            take: 2,
          })
        : [];
      const at = orderInstant(o.date);
      const paid = o.status === 'PAID' || o.status === 'DELIVERED';
      await prisma.order.create({
        data: {
          userId: users.length === 1 ? users[0].id : null,
          source: o.source,
          invoiceNumber: o.invoiceNumber,
          createdAt: at,
          shippingAddress: {
            fullName: o.customerName,
            streetAddress: o.streetAddress,
            city: o.city,
            postalCode: '',
            country: 'Sri Lanka',
            ...(o.phone ? { phone: o.phone, phoneVerified: false } : {}),
          },
          paymentMethod: o.paymentMethod,
          itemsPrice: money(o.itemsPrice),
          shippingPrice: money(o.shippingPrice),
          taxPrice: '0.00',
          totalPrice: money(o.totalPrice),
          advancePaid: money(o.advancePaid),
          status: o.status,
          paidAt: paid ? at : null,
          deliveredAt: o.status === 'DELIVERED' ? at : null,
          deliveryMethod: o.deliveryMethod,
          fulfilment: o.fulfilment,
          notes: o.notes,
          campaignId: campaignId(o.campaign),
          orderitems: {
            create: o.items.map((item) => {
              const product = findProduct(item.item)!;
              return {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                image: product.images[0] ?? '',
                qty: item.qty,
                price: money(item.price),
                size: item.size,
                color: item.color,
              };
            }),
          },
        },
      });
    }

    console.log(
      `\nImported ${newOrders.length} orders, ${expensesCreated} expenses and ${campaignsCreated} campaigns.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
