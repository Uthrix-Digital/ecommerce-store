'use client';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { paymentMethodSchema } from '@/features/checkout/schemas';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BANK_TRANSFER,
  CASH_ON_DELIVERY,
  DEFAULT_PAYMENT_METHOD,
  isBankTransfer,
} from '@/features/checkout/payment-methods';
import type { BankAccountDetails } from '@/features/bank-accounts/types';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Banknote, Landmark, Loader } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { updateUserPaymentMethod } from '@/features/users/actions';
import { track } from '@/features/analytics/track';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import BankDetails from '@/features/checkout/components/bank-details';
import { cn } from '@/lib/utils';

const METHOD_INFO: Record<
  string,
  {
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  [CASH_ON_DELIVERY]: {
    label: 'Cash on delivery',
    hint: 'Pay when your order arrives',
    icon: Banknote,
  },
  [BANK_TRANSFER]: {
    label: 'Bank transfer',
    hint: 'Transfer to our bank account and send us the slip',
    icon: Landmark,
  },
};

const PaymentMethodForm = ({
  preferredPaymentMethod,
  paymentMethods,
  bankAccounts,
}: {
  preferredPaymentMethod: string | null;
  // The methods offered right now (getAvailablePaymentMethods)
  paymentMethods: string[];
  bankAccounts: BankAccountDetails[];
}) => {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof paymentMethodSchema>>({
    resolver: zodResolver(paymentMethodSchema),
    defaultValues: {
      // A saved method the store no longer offers falls back to the default
      type:
        preferredPaymentMethod &&
        paymentMethods.includes(preferredPaymentMethod)
          ? preferredPaymentMethod
          : DEFAULT_PAYMENT_METHOD,
    },
  });

  const [isPending, startTransition] = useTransition();
  const selectedMethod = form.watch('type');

  const onSubmit = async (values: z.infer<typeof paymentMethodSchema>) => {
    startTransition(async () => {
      const res = await updateUserPaymentMethod(values);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
        return;
      }

      track({ name: 'add_payment_info', paymentType: values.type });
      router.push('/place-order');
    });
  };

  return (
    <CheckoutCard
      title='Payment'
      subtitle='Choose how you want to pay for your order.'
    >
      <Form {...form}>
        <form
          method='post'
          className='flex flex-col gap-6'
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FormField
            control={form.control}
            name='type'
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className='flex flex-col gap-3'
                  >
                    {paymentMethods.map((paymentMethod) => {
                      const info = METHOD_INFO[paymentMethod] ?? {
                        label: paymentMethod,
                        hint: '',
                        icon: Banknote,
                      };
                      const Icon = info.icon;
                      const selected = field.value === paymentMethod;
                      return (
                        <FormItem
                          key={paymentMethod}
                          className={cn(
                            'flex items-center gap-3 space-y-0 rounded-[10px] border px-4 py-3.5 transition-colors',
                            selected
                              ? 'border-brand-blue bg-brand-blue/5'
                              : 'border-brand-line'
                          )}
                        >
                          <FormControl>
                            <RadioGroupItem
                              value={paymentMethod}
                              checked={selected}
                              className='border-brand-blue text-brand-blue'
                            />
                          </FormControl>
                          <FormLabel className='flex flex-1 cursor-pointer items-center justify-between gap-3 font-normal'>
                            <span className='flex flex-col gap-0.5'>
                              <span className='text-base font-semibold text-brand-ink'>
                                {info.label}
                              </span>
                              {info.hint && (
                                <span className='text-xs text-brand-ink2'>
                                  {info.hint}
                                </span>
                              )}
                            </span>
                            <Icon className='size-6 shrink-0 text-brand-blue' />
                          </FormLabel>
                        </FormItem>
                      );
                    })}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {isBankTransfer(selectedMethod) && (
            <div className='flex flex-col gap-3'>
              <p className='text-sm text-brand-ink2'>
                Transfer your order total to this account. On the next step you
                can upload the payment slip, or send it to us on WhatsApp.
              </p>
              <BankDetails accounts={bankAccounts} />
            </div>
          )}

          <button
            type='submit'
            disabled={isPending}
            className='flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-blue md:h-[38px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70'
          >
            {isPending && <Loader className='size-4 animate-spin' />}
            Continue to review
          </button>
        </form>
      </Form>
    </CheckoutCard>
  );
};

export default PaymentMethodForm;
