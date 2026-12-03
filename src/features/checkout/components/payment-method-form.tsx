'use client';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { paymentMethodSchema } from '@/features/checkout/schemas';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEFAULT_PAYMENT_METHOD,
  PAYMENT_METHODS,
} from '@/features/checkout/payment-methods';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Banknote, Loader } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { updateUserPaymentMethod } from '@/features/users/actions';
import { track } from '@/features/analytics/track';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import { cn } from '@/lib/utils';

const METHOD_INFO: Record<
  string,
  {
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  CashOnDelivery: {
    label: 'Cash on delivery',
    hint: 'Pay when your order arrives',
    icon: Banknote,
  },
};

const PaymentMethodForm = ({
  preferredPaymentMethod,
}: {
  preferredPaymentMethod: string | null;
}) => {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof paymentMethodSchema>>({
    resolver: zodResolver(paymentMethodSchema),
    defaultValues: {
      // A saved method the store no longer offers falls back to the default
      type:
        preferredPaymentMethod &&
        PAYMENT_METHODS.includes(preferredPaymentMethod)
          ? preferredPaymentMethod
          : DEFAULT_PAYMENT_METHOD,
    },
  });

  const [isPending, startTransition] = useTransition();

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
      subtitle='Pay in cash when your order is delivered.'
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
                    {PAYMENT_METHODS.map((paymentMethod) => {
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
