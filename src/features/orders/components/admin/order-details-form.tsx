'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { orderDetailsSchema } from '@/features/orders/schemas';
import { updateOrderDetails } from '@/features/orders/actions';
import {
  DELIVERY_METHOD_LABELS,
  DELIVERY_METHODS,
  FULFILMENT_STAGE_LABELS,
  FULFILMENT_STAGES,
} from '@/features/orders/channels';
import type { OrderDetailsInput } from '@/features/orders/types';
import type { CampaignOption } from '@/features/campaigns/types';
import CampaignSelect from '@/features/campaigns/components/admin/campaign-select';

const NO_METHOD = 'none';

// The parts of an order the team keeps up to date while working on it
const OrderDetailsForm = ({
  orderId,
  values,
  canChangeAdvance,
  campaigns,
}: {
  orderId: string;
  values: OrderDetailsInput;
  canChangeAdvance: boolean;
  campaigns: CampaignOption[];
}) => {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const form = useForm<OrderDetailsInput>({
    resolver: zodResolver(orderDetailsSchema),
    defaultValues: values,
  });

  const onSubmit = (data: OrderDetailsInput) =>
    startTransition(async () => {
      const res = await updateOrderDetails(orderId, data);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success) form.reset(data);
    });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='grid gap-4'>
        <FormField
          control={form.control}
          name='fulfilment'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stage</FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                items={FULFILMENT_STAGE_LABELS}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {FULFILMENT_STAGES.map((stage) => (
                    <SelectItem key={stage} value={stage}>
                      {FULFILMENT_STAGE_LABELS[stage]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='deliveryMethod'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Delivery</FormLabel>
              <Select
                value={field.value ?? NO_METHOD}
                items={{ [NO_METHOD]: 'Not set', ...DELIVERY_METHOD_LABELS }}
                onValueChange={(v) =>
                  field.onChange(v === NO_METHOD ? null : v)
                }
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={NO_METHOD}>Not set</SelectItem>
                  {DELIVERY_METHODS.map((method) => (
                    <SelectItem key={method} value={method}>
                      {DELIVERY_METHOD_LABELS[method]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='advancePaid'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Advance received</FormLabel>
              <FormControl>
                <Input type='number' disabled={!canChangeAdvance} {...field} />
              </FormControl>
              {!canChangeAdvance && (
                <FormDescription>
                  Only an unpaid order&apos;s advance can change
                </FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
        {campaigns.length > 0 && (
          <FormField
            control={form.control}
            name='campaignId'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ad campaign</FormLabel>
                <FormControl>
                  <CampaignSelect
                    campaigns={campaigns}
                    value={field.value}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name='notes'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type='submit'
          size='sm'
          disabled={isPending || !form.formState.isDirty}
        >
          {isPending ? 'Saving...' : 'Save'}
        </Button>
      </form>
    </Form>
  );
};

export default OrderDetailsForm;
