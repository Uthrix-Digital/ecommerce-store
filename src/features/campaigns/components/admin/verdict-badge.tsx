import { cn } from '@/lib/utils';
import {
  CAMPAIGN_VERDICT_LABELS,
  CampaignVerdict,
} from '@/features/campaigns/metrics';

const tone: Record<CampaignVerdict, string> = {
  SCALE: 'bg-brand-green/10 text-[#1b8a09]',
  PROFITABLE: 'bg-brand-teal/10 text-brand-teal',
  LOSING: 'bg-brand-red/10 text-red-700',
  NO_SPEND: 'bg-muted text-muted-foreground',
};

// The label carries the meaning; colour only reinforces it
const VerdictBadge = ({ verdict }: { verdict: CampaignVerdict }) => (
  <span
    className={cn(
      'inline-flex w-fit items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold',
      tone[verdict]
    )}
  >
    {CAMPAIGN_VERDICT_LABELS[verdict]}
  </span>
);

export default VerdictBadge;
