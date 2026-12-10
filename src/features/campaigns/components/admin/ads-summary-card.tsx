import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { formatPercent, ratio, toNumber } from '@/features/dashboard/metrics';
import { formatRoas } from '@/features/campaigns/metrics';

type AdsSummary = {
  spend: string;
  unlinkedSpend: string;
  orders: number;
  adOrders: number;
  adRevenue: string;
  topCampaigns: {
    id: string;
    name: string;
    orders: number;
    revenue: string;
    spend: string;
  }[];
};

const money = (value: number | string | null) =>
  formatCurrency(value, { cents: false });

// "How is marketing working?" for the dashboard period, like the
// spreadsheet's Meta ads block
const AdsSummaryCard = ({ summary }: { summary: AdsSummary }) => {
  const spend = toNumber(summary.spend);
  const revenue = toNumber(summary.adRevenue);
  const stats = [
    { label: 'Ad spend', value: money(spend) },
    { label: 'ROAS', value: formatRoas(ratio(revenue, spend)) },
    {
      label: 'Orders from ads',
      value: `${formatNumber(summary.adOrders)} · ${formatPercent(
        ratio(summary.adOrders, summary.orders)
      )}`,
    },
    {
      label: 'Cost per order',
      value: money(ratio(spend, summary.adOrders)),
    },
  ];

  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0'>
        <CardTitle>Meta ads</CardTitle>
        <Link
          href='/admin/campaigns'
          className='text-sm text-muted-foreground hover:text-foreground'
        >
          All campaigns
        </Link>
      </CardHeader>
      <CardContent className='space-y-4'>
        <dl className='grid grid-cols-2 gap-3'>
          {stats.map((stat) => (
            <div key={stat.label} className='rounded-lg bg-muted/50 p-3'>
              <dt className='text-xs text-muted-foreground'>{stat.label}</dt>
              <dd className='text-lg font-bold tabular-nums'>{stat.value}</dd>
            </div>
          ))}
        </dl>
        {toNumber(summary.unlinkedSpend) > 0 && (
          <p className='text-xs text-muted-foreground'>
            {money(summary.unlinkedSpend)} of ad spend isn&apos;t linked to a
            campaign.
          </p>
        )}
        {summary.topCampaigns.length > 0 && (
          <ol className='space-y-2 text-sm'>
            {summary.topCampaigns.map((c) => (
              <li
                key={c.id}
                className='flex items-baseline justify-between gap-3'
              >
                <Link
                  href={`/admin/campaigns/${c.id}`}
                  className='truncate hover:underline'
                >
                  {c.name}
                </Link>
                <span className='shrink-0 tabular-nums'>
                  {money(c.revenue)}{' '}
                  <span className='text-muted-foreground'>
                    ·{' '}
                    {formatRoas(ratio(toNumber(c.revenue), toNumber(c.spend)))}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
};

export default AdsSummaryCard;
