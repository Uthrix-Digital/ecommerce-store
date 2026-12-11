'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Control, FieldPath, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { insertCampaignSchema } from '@/features/campaigns/schemas';
import { campaignDefaultValues } from '@/features/campaigns/defaults';
import { createCampaign, updateCampaign } from '@/features/campaigns/actions';
import {
  AD_FORMAT_LABELS,
  AD_FORMATS,
  CAMPAIGN_OBJECTIVE_LABELS,
  CAMPAIGN_OBJECTIVES,
  CAMPAIGN_PLATFORM_LABELS,
  CAMPAIGN_PLATFORMS,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUSES,
} from '@/features/campaigns/constants';
import type { CampaignInput } from '@/features/campaigns/types';

const NONE = 'none';

type Field = FieldPath<CampaignInput>;

const Choice = ({
  control,
  name,
  label,
  options,
  optional = false,
}: {
  control: Control<CampaignInput>;
  name: Field;
  label: string;
  options: { value: string; label: string }[];
  optional?: boolean;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <Select
          value={String(field.value || NONE)}
          items={[
            ...(optional ? [{ value: NONE, label: 'Not set' }] : []),
            ...options,
          ]}
          onValueChange={(v) => field.onChange(v === NONE ? '' : v)}
        >
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {optional && <SelectItem value={NONE}>Not set</SelectItem>}
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

const Text = ({
  control,
  name,
  label,
  type = 'text',
  description,
}: {
  control: Control<CampaignInput>;
  name: Field;
  label: string;
  type?: string;
  description?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input
            type={type}
            min={type === 'number' ? 0 : undefined}
            {...field}
            value={String(field.value ?? '')}
          />
        </FormControl>
        {description && <FormDescription>{description}</FormDescription>}
        <FormMessage />
      </FormItem>
    )}
  />
);

const options = <T extends string>(
  values: readonly T[],
  labels: Record<T, string>
) => values.map((value) => ({ value, label: labels[value] }));

// A Meta campaign: what it is, and the results copied from Ads Manager.
// Spend comes from Meta ads expenses linked to it, not from this form.
const CampaignForm = ({
  campaign,
  products,
}: {
  campaign?: CampaignInput & { id: string };
  products: { id: string; name: string }[];
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const form = useForm<CampaignInput>({
    resolver: zodResolver(insertCampaignSchema),
    defaultValues: campaign ?? campaignDefaultValues,
  });

  const onSubmit = (values: CampaignInput) =>
    startTransition(async () => {
      const res = campaign
        ? await updateCampaign({ ...values, id: campaign.id })
        : await createCampaign(values);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success) router.push('/admin/campaigns');
    });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle>Campaign</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-4 md:grid-cols-2'>
            <div className='md:col-span-2'>
              <Text
                control={form.control}
                name='name'
                label='Name'
                description='As it appears in Ads Manager'
              />
            </div>
            <Choice
              control={form.control}
              name='status'
              label='Status'
              options={options(CAMPAIGN_STATUSES, CAMPAIGN_STATUS_LABELS)}
            />
            <Choice
              control={form.control}
              name='objective'
              label='Objective'
              optional
              options={options(CAMPAIGN_OBJECTIVES, CAMPAIGN_OBJECTIVE_LABELS)}
            />
            <Choice
              control={form.control}
              name='platform'
              label='Platform'
              optional
              options={options(CAMPAIGN_PLATFORMS, CAMPAIGN_PLATFORM_LABELS)}
            />
            <Choice
              control={form.control}
              name='adFormat'
              label='Ad format'
              optional
              options={options(AD_FORMATS, AD_FORMAT_LABELS)}
            />
            <Choice
              control={form.control}
              name='productId'
              label='Product promoted'
              optional
              options={products.map((p) => ({ value: p.id, label: p.name }))}
            />
            <Text
              control={form.control}
              name='audience'
              label='Audience / notes'
            />
            <Text
              control={form.control}
              name='startDate'
              label='Start date'
              type='date'
            />
            <Text
              control={form.control}
              name='endDate'
              label='End date'
              type='date'
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Results from Ads Manager</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Text
              control={form.control}
              name='reach'
              label='Reach'
              type='number'
            />
            <Text
              control={form.control}
              name='impressions'
              label='Impressions'
              type='number'
            />
            <Text
              control={form.control}
              name='linkClicks'
              label='Link clicks'
              type='number'
            />
            <Text
              control={form.control}
              name='conversations'
              label='Conversations started'
              type='number'
            />
            <p className='text-sm text-muted-foreground sm:col-span-2 lg:col-span-4'>
              Ad spend is not typed here: add each payment to Meta on the
              Expenses page (category Meta ads) and pick this campaign. Pick the
              campaign on each order it brought in, too.
            </p>
          </CardContent>
        </Card>

        <Button type='submit' disabled={isPending}>
          {isPending ? 'Saving...' : campaign ? 'Save' : 'Add campaign'}
        </Button>
      </form>
    </Form>
  );
};

export default CampaignForm;
