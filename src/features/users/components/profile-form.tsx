'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BadgeCheckIcon, Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from '@/features/users/actions';
import { updateProfileSchema } from '@/features/users/schemas';
import { checkoutInputClass } from '@/features/checkout/components/shipping-address-form';
import {
  Field,
  primaryButtonClass,
} from '@/features/users/components/account/account-card';

type FormValues = z.infer<typeof updateProfileSchema>;

// Name is editable; the email is the sign-in identity and stays read-only
const ProfileForm = ({
  name,
  email,
  emailVerified,
}: {
  name: string;
  email: string;
  emailVerified: boolean;
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name, email },
  });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const res = await updateProfile(values);

      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });

      if (res.success) {
        form.reset(values);
        // Re-render the header and sidebar with the new name
        router.refresh();
      }
    });
  };

  const nameError = form.formState.errors.name?.message;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className='flex flex-col gap-5'
    >
      <div className='grid gap-5 sm:grid-cols-2'>
        <Field label='Full name' htmlFor='profile-name'>
          <input
            id='profile-name'
            autoComplete='name'
            aria-invalid={!!nameError}
            className={checkoutInputClass}
            {...form.register('name')}
          />
          {nameError && <p className='text-sm text-destructive'>{nameError}</p>}
        </Field>
        <Field
          label='Email'
          htmlFor='profile-email'
          hint='Your email is how you sign in, so it cannot be changed here.'
        >
          <div className='relative'>
            <input
              id='profile-email'
              value={email}
              readOnly
              className={`${checkoutInputClass} cursor-not-allowed bg-[#f7f7f6] pr-24 text-brand-body`}
            />
            {emailVerified && (
              <span className='absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-full bg-brand-green/10 px-2 py-0.5 text-[11px] font-bold text-[#1b8a09]'>
                <BadgeCheckIcon className='size-3.5' aria-hidden='true' />
                Verified
              </span>
            )}
          </div>
        </Field>
      </div>
      <div>
        <button
          type='submit'
          disabled={isPending || !form.formState.isDirty}
          className={primaryButtonClass}
        >
          {isPending && <Loader className='size-4 animate-spin' />}
          Save changes
        </button>
      </div>
    </form>
  );
};

export default ProfileForm;
