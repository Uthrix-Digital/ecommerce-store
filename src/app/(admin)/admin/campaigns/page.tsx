import { Metadata } from 'next';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { businessConfig } from '@/config/business';
import { formatPercent, ratio, toNumber } from '@/features/dashboard/metrics';
import { getCampaignsWithResults } from '@/features/campaigns/queries';
import { deleteCampaign } from '@/features/campaigns/actions';
import { campaignPerformance, formatRoas } from '@/features/campaigns/metrics';
import {
  CAMPAIGN_OBJECTIVE_LABELS,
  CAMPAIGN_STATUS_LABELS,
} from '@/features/campaigns/constants';
import VerdictBadge from '@/features/campaigns/components/admin/verdict-badge';

export const metadata: Metadata = {
  title: 'Meta campaigns',
};

const money = (value: number | string | null) =>
  formatCurrency(value, { cents: false });

const Stat = ({ label, value }: { label: string; value: string }) => (
  <Card>
    <CardHeader className='p-4 pb-1'>
      <CardTitle className='text-xs font-medium text-muted-foreground'>
        {label}
      </CardTitle>
    </CardHeader>
    <CardContent className='p-4 pt-0 text-xl font-bold tabular-nums'>
      {value}
    </CardContent>
  </Card>
);

const AdminCampaignsPage = async () => {
  await requireAdmin();

  const campaigns = await getCampaignsWithResults();
  const { targetRoas } = businessConfig;

  const rows = campaigns.map((c) => ({
    ...c,
    result: campaignPerformance(
      {
        spend: toNumber(c.spend),
        orders: c.orders,
        revenue: toNumber(c.revenue),
        impressions: c.impressions,
        linkClicks: c.linkClicks,
        conversations: c.conversations,
      },
      targetRoas
    ),
  }));
  const totals = rows.reduce(
    (t, r) => ({
      spend: t.spend + toNumber(r.spend),
      orders: t.orders + r.orders,
      revenue: t.revenue + toNumber(r.revenue),
    }),
    { spend: 0, orders: 0, revenue: 0 }
  );

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-center gap-3'>
        <div>
          <h1 className='h2-bold'>Meta campaigns</h1>
          <p className='text-xs text-muted-foreground'>
            All time. A campaign at {targetRoas}× return on ad spend or more is
            marked &ldquo;Scale it&rdquo;.
          </p>
        </div>
        <Button
          render={<Link href='/admin/campaigns/create' />}
          nativeButton={false}
          size='sm'
          className='ml-auto'
        >
          <PlusIcon className='size-4' aria-hidden='true' /> Add campaign
        </Button>
      </div>

      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        <Stat label='Ad spend (linked)' value={money(totals.spend)} />
        <Stat label='Orders from ads' value={formatNumber(totals.orders)} />
        <Stat label='Revenue from ads' value={money(totals.revenue)} />
        <Stat
          label='Overall ROAS'
          value={formatRoas(ratio(totals.revenue, totals.spend))}
        />
      </div>

      <div className='overflow-x-auto rounded-lg border bg-background'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>CAMPAIGN</TableHead>
              <TableHead className='text-right'>SPEND</TableHead>
              <TableHead className='text-right'>CONVERSATIONS</TableHead>
              <TableHead className='text-right'>ORDERS</TableHead>
              <TableHead className='text-right'>REVENUE</TableHead>
              <TableHead className='text-right'>COST / ORDER</TableHead>
              <TableHead className='text-right'>ROAS</TableHead>
              <TableHead>VERDICT</TableHead>
              <TableHead>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className='py-10 text-center text-muted-foreground'
                >
                  No campaigns yet
                </TableCell>
              </TableRow>
            )}
            {rows.map((c) => (
              <TableRow key={c.id}>
                <TableCell className='min-w-56'>
                  <span className='font-medium'>{c.name}</span>
                  <span className='block text-xs text-muted-foreground'>
                    {[
                      CAMPAIGN_STATUS_LABELS[c.status],
                      c.objective && CAMPAIGN_OBJECTIVE_LABELS[c.objective],
                      c.productName,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {money(c.spend)}
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {formatNumber(c.conversations)}
                  {c.result.costPerConversation !== null && (
                    <span className='block text-xs text-muted-foreground'>
                      {money(c.result.costPerConversation)} each
                    </span>
                  )}
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {formatNumber(c.orders)}
                  {c.result.conversionRate !== null && (
                    <span className='block text-xs text-muted-foreground'>
                      {formatPercent(c.result.conversionRate)} of chats
                    </span>
                  )}
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {money(c.revenue)}
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {money(c.result.costPerOrder)}
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {formatRoas(c.result.roas)}
                </TableCell>
                <TableCell>
                  <VerdictBadge verdict={c.result.verdict} />
                </TableCell>
                <TableCell className='whitespace-nowrap'>
                  <Button
                    render={<Link href={`/admin/campaigns/${c.id}`} />}
                    nativeButton={false}
                    variant='outline'
                    size='sm'
                  >
                    Edit
                  </Button>
                  <DeleteDialog id={c.id} action={deleteCampaign} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminCampaignsPage;
