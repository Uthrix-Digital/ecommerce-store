'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUpDefaultValues } from '@/features/auth/defaults';
import Link from 'next/link';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { signUpUser } from '@/features/auth/actions';
import { useSearchParams } from 'next/navigation';
import { MailCheckIcon } from 'lucide-react';

const SignUpButton = () => {
  const { pending } = useFormStatus();

  return (
    <Button
      type='submit'
      disabled={pending}
      className='w-full'
      variant='default'
    >
      {pending ? 'Submitting...' : 'Sign Up'}
    </Button>
  );
};

const SignUpForm = () => {
  const [data, action] = useActionState(signUpUser, {
    success: false,
    message: '',
  });

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  // After sign-up the user must verify their email before signing in
  if (data.success) {
    return (
      <div className='space-y-4 text-center'>
        <MailCheckIcon className='mx-auto size-10' />
        <p className='font-bold'>Check your inbox</p>
        <p className='text-sm text-muted-foreground'>{data.message}</p>
        <p className='text-sm text-muted-foreground'>
          No email? Check spam, or{' '}
          <Link href='/sign-in' className='link'>
            sign in
          </Link>{' '}
          to get a new link.
        </p>
      </div>
    );
  }

  return (
    <form action={action}>
      <input type='hidden' name='callbackUrl' value={callbackUrl} />
      <div className='space-y-6'>
        <div>
          <Label htmlFor='name'>Name</Label>
          <Input
            id='name'
            name='name'
            type='text'
            required
            autoComplete='name'
            defaultValue={signUpDefaultValues.name}
          />
        </div>
        <div>
          <Label htmlFor='email'>Email</Label>
          <Input
            id='email'
            name='email'
            type='email'
            required
            autoComplete='email'
            defaultValue={signUpDefaultValues.email}
          />
        </div>
        <div>
          <Label htmlFor='password'>Password</Label>
          <Input
            id='password'
            name='password'
            type='password'
            required
            minLength={8}
            maxLength={128}
            autoComplete='new-password'
            defaultValue={signUpDefaultValues.password}
          />
          <p className='mt-1 text-xs text-muted-foreground'>
            At least 8 characters.
          </p>
        </div>
        <div>
          <Label htmlFor='confirmPassword'>Confirm Password</Label>
          <Input
            id='confirmPassword'
            name='confirmPassword'
            type='password'
            required
            autoComplete='new-password'
            defaultValue={signUpDefaultValues.confirmPassword}
          />
        </div>
        <div>
          <SignUpButton />
        </div>

        {data && !data.success && data.message && (
          <div className='text-center text-destructive'>{data.message}</div>
        )}

        <div className='text-sm text-center text-muted-foreground'>
          Already have an account?{' '}
          <Link
            href={`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            className='link'
          >
            Sign In
          </Link>
        </div>
      </div>
    </form>
  );
};

export default SignUpForm;
