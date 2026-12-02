'use client';

import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { ShippingAddress } from '@/features/checkout/types';
import { shippingAddressSchema } from '@/features/checkout/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Loader } from 'lucide-react';
import { updateUserAddress } from '@/features/users/actions';
import { shippingAddressDefaultValues } from '@/features/checkout/defaults';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import { cn } from '@/lib/utils';

type FormValues = z.infer<typeof shippingAddressSchema>;

// Field layout from the "Delivery info" design (also used on the account page)
export const ADDRESS_FIELDS: {
  name: 'fullName' | 'streetAddress' | 'city' | 'postalCode' | 'country';
  label: string;
  placeholder: string;
  autoComplete: string;
  half?: boolean;
}[] = [
  {
    name: 'fullName',
    label: 'Full name',
    placeholder: 'Your full name',
    autoComplete: 'name',
  },
  {
    name: 'streetAddress',
    label: 'Street address',
    placeholder: 'Address',
    autoComplete: 'street-address',
  },
  {
    name: 'city',
    label: 'Town / City',
    placeholder: 'City',
    autoComplete: 'address-level2',
    half: true,
  },
  {
    name: 'postalCode',
    label: 'ZIP code',
    placeholder: 'Zip code',
    autoComplete: 'postal-code',
    half: true,
  },
  {
    name: 'country',
    label: 'Country',
    placeholder: 'Country',
    autoComplete: 'country-name',
  },
];

// 16px text below md: iOS zooms into any field with smaller text
export const checkoutInputClass =
  'h-11 w-full rounded-[10px] border border-brand-line bg-white px-3 text-base text-brand-ink md:h-[38px] md:text-sm placeholder:text-brand-gray focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue';

const ShippingAddressForm = ({ address }: { address: ShippingAddress }) => {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: address || shippingAddressDefaultValues,
  });

  const [isPending, startTransition] = useTransition();

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    startTransition(async () => {
      const res = await updateUserAddress(values);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
        return;
      }

      router.push('/payment-method');
    });
  };

  return (
    <CheckoutCard title='Delivery info'>
      <Form {...form}>
        <form
          method='post'
          className='flex flex-col gap-6'
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className='grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2'>
            {ADDRESS_FIELDS.map((f) => (
              <FormField
                key={f.name}
                control={form.control}
                name={f.name}
                render={({ field }) => (
                  <FormItem
                    className={cn('space-y-2', !f.half && 'sm:col-span-2')}
                  >
                    <FormLabel className='text-base font-normal text-brand-ink'>
                      {f.label} *
                    </FormLabel>
                    <FormControl>
                      <input
                        {...field}
                        value={field.value ?? ''}
                        placeholder={f.placeholder}
                        autoComplete={f.autoComplete}
                        className={checkoutInputClass}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </div>
          <button
            type='submit'
            disabled={isPending}
            className='flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-blue md:h-[38px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70'
          >
            {isPending && <Loader className='size-4 animate-spin' />}
            Continue to payment
          </button>
        </form>
      </Form>
    </CheckoutCard>
  );
};

export default ShippingAddressForm;
