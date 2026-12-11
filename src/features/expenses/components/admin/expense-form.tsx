'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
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
import { Button } from '@/components/ui/button';
import { insertExpenseSchema } from '@/features/expenses/schemas';
import { expenseDefaultValues } from '@/features/expenses/defaults';
import { createExpense, updateExpense } from '@/features/expenses/actions';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
} from '@/features/expenses/constants';
import type { ExpenseInput } from '@/features/expenses/types';
import type { CampaignOption } from '@/features/campaigns/types';
import CampaignSelect from '@/features/campaigns/components/admin/campaign-select';

const ExpenseForm = ({
  expense,
  today,
  campaigns,
}: {
  expense?: ExpenseInput & { id: string };
  today: string;
  campaigns: CampaignOption[];
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const form = useForm<ExpenseInput>({
    resolver: zodResolver(insertExpenseSchema),
    defaultValues: expense ?? { ...expenseDefaultValues, spentOn: today },
  });

  const isAds = form.watch('category') === 'META_ADS';

  const onSubmit = (values: ExpenseInput) =>
    startTransition(async () => {
      const res = expense
        ? await updateExpense({ ...values, id: expense.id })
        : await createExpense(values);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success) router.push('/admin/expenses');
    });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='grid gap-4 md:grid-cols-2'
      >
        <FormField
          control={form.control}
          name='spentOn'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input type='date' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='category'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select
                value={field.value}
                items={EXPENSE_CATEGORY_LABELS}
                onValueChange={(value) => {
                  field.onChange(value);
                  // Only Meta ads spend belongs to a campaign
                  if (value !== 'META_ADS') form.setValue('campaignId', '');
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {EXPENSE_CATEGORY_LABELS[category]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        {isAds && campaigns.length > 0 && (
          <FormField
            control={form.control}
            name='campaignId'
            render={({ field }) => (
              <FormItem className='md:col-span-2'>
                <FormLabel>Campaign</FormLabel>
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
          name='description'
          render={({ field }) => (
            <FormItem className='md:col-span-2'>
              <FormLabel>What it was for</FormLabel>
              <FormControl>
                <Input placeholder='e.g. 2 m pink felt' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='amount'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type='number' step='0.01' min='0' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className='flex items-end'>
          <Button type='submit' disabled={isPending}>
            {isPending ? 'Saving...' : expense ? 'Save' : 'Add expense'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ExpenseForm;
