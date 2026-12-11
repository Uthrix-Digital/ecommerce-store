'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resetPassword } from '@/features/auth/actions';
import { PASSWORD_HINT } from '@/features/auth/schemas';

const SubmitButton = () => {
  const { pending } = useFormStatus();

  return (
    <Button type='submit' disabled={pending} className='w-full'>
      {pending ? 'Saving...' : 'Set new password'}
    </Button>
  );
};

// On success the action redirects to /sign-in?reset=success
const ResetPasswordForm = ({ token }: { token: string }) => {
  const [data, action] = useActionState(resetPassword, {
    success: false,
    message: '',
  });

  return (
    <form action={action} className='space-y-6'>
      <input type='hidden' name='token' value={token} />
      <div>
        <Label htmlFor='password'>New password</Label>
        <Input
          id='password'
          name='password'
          type='password'
          required
          minLength={8}
          maxLength={128}
          autoComplete='new-password'
        />
        <p className='mt-1 text-xs text-muted-foreground'>{PASSWORD_HINT}</p>
      </div>
      <div>
        <Label htmlFor='confirmPassword'>Confirm new password</Label>
        <Input
          id='confirmPassword'
          name='confirmPassword'
          type='password'
          required
          autoComplete='new-password'
        />
      </div>
      <SubmitButton />

      {data.message && (
        <div className='text-center text-destructive'>{data.message}</div>
      )}
    </form>
  );
};

export default ResetPasswordForm;
