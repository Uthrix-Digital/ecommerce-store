'use client';

import { useRouter } from 'next/navigation';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { insertBankAccountSchema } from '@/features/bank-accounts/schemas';
import { bankAccountDefaultValues } from '@/features/bank-accounts/defaults';
import { BankAccountInput } from '@/features/bank-accounts/types';
import {
  createBankAccount,
  updateBankAccount,
} from '@/features/bank-accounts/actions';

type TextField = 'bankName' | 'branch' | 'accountName' | 'accountNumber';

const TEXT_FIELDS: {
  name: TextField;
  label: string;
  placeholder: string;
  description?: string;
}[] = [
  {
    name: 'bankName',
    label: 'Bank',
    placeholder: 'e.g. Commercial Bank of Ceylon',
  },
  {
    name: 'branch',
    label: 'Branch (optional)',
    placeholder: 'e.g. Colombo Fort',
  },
  {
    name: 'accountName',
    label: 'Account name',
    placeholder: 'The name on the account',
    description: 'Exactly as the bank has it, so transfers go through.',
  },
  {
    name: 'accountNumber',
    label: 'Account number',
    placeholder: 'e.g. 8001234567',
    description: 'Customers send money to this number: check it carefully.',
  },
];

const BankAccountForm = ({
  account,
}: {
  account?: BankAccountInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<BankAccountInput>({
    resolver: zodResolver(insertBankAccountSchema),
    defaultValues: account
      ? { ...account, branch: account.branch ?? '' }
      : bankAccountDefaultValues,
  });

  const onSubmit = (values: BankAccountInput) => {
    startTransition(async () => {
      const res = account
        ? await updateBankAccount({ ...values, id: account.id })
        : await createBankAccount(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/bank-accounts');
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <div className='grid gap-5 md:grid-cols-2'>
          {TEXT_FIELDS.map(({ name, label, placeholder, description }) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{label}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={placeholder}
                      autoComplete='off'
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  {description && (
                    <FormDescription>{description}</FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <FormField
            control={form.control}
            name='position'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Position</FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    min={0}
                    step={1}
                    {...field}
                    value={String(field.value ?? '')}
                  />
                </FormControl>
                <FormDescription>Lower numbers show first.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='isActive'
            render={({ field }) => (
              <FormItem className='flex flex-row items-center gap-2 space-y-0 self-center'>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                  />
                </FormControl>
                <FormLabel>Show to customers at checkout</FormLabel>
              </FormItem>
            )}
          />
        </div>

        <Button type='submit' size='lg' disabled={isPending} className='w-full'>
          {isPending ? 'Saving…' : account ? 'Update account' : 'Add account'}
        </Button>
      </form>
    </Form>
  );
};

export default BankAccountForm;
