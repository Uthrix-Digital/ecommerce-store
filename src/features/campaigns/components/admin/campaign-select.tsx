'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CAMPAIGN_STATUS_LABELS } from '@/features/campaigns/constants';
import type { CampaignOption } from '@/features/campaigns/types';

const campaignLabel = (campaign: CampaignOption) =>
  campaign.status === 'ACTIVE'
    ? campaign.name
    : `${campaign.name} (${CAMPAIGN_STATUS_LABELS[campaign.status].toLowerCase()})`;

// Radix Select can't hold an empty value, so "none" stands for no campaign
const NONE = 'none';

// Pick the Meta ad campaign an order came from or an expense paid for.
// Render inside a FormControl; the form stores '' for none.
const CampaignSelect = ({
  campaigns,
  value,
  onChange,
  id,
}: {
  campaigns: CampaignOption[];
  value: string | null | undefined;
  onChange: (value: string) => void;
  id?: string;
}) => (
  <Select
    value={value || NONE}
    items={[
      { value: NONE, label: 'None' },
      ...campaigns.map((campaign) => ({
        value: campaign.id,
        label: campaignLabel(campaign),
      })),
    ]}
    onValueChange={(v) => onChange(!v || v === NONE ? '' : v)}
  >
    <SelectTrigger id={id}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value={NONE}>None</SelectItem>
      {campaigns.map((campaign) => (
        <SelectItem key={campaign.id} value={campaign.id}>
          {campaignLabel(campaign)}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default CampaignSelect;
