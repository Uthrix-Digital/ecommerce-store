'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUpDefaultValues } from '@/features/auth/defaults';
import Link from 'next/link';
import { startTransition, useActionState, useRef, useState } from 'react';
import { signUpUser } from '@/features/auth/actions';
import { useSearchParams } from 'next/navigation';
import { CheckIcon, MailCheckIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import PasswordRules from '@/features/auth/components/password-rules';
import { meetsPasswordRules } from '@/features/auth/schemas';

const SignUpForm = () => {
  const [data, action, pending] = useActionState(signUpUser, {
    success: false,
    message: '',
  });

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [password, setPassword] = useState(signUpDefaultValues.password);
  const [confirmPassword, setConfirmPassword] = useState(
    signUpDefaultValues.confirmPassword
  );
  // Flag a mismatch as soon as the confirmation can no longer match (it stops
  // being the start of the password), or once the user leaves the field or
  // submits. Not while they are still typing a correct confirmation.
  const [showMismatch, setShowMismatch] = useState(false);
  const confirmRef = useRef<HTMLInputElement>(null);

  const passwordsMatch = password === confirmPassword;
  const mismatch =
    !passwordsMatch &&
    (showMismatch ||
      (confirmPassword !== '' && !password.startsWith(confirmPassword)));
  const matched = passwordsMatch && confirmPassword !== '';
  const passwordValid = meetsPasswordRules(password);

  // Submit through onSubmit rather than <form action>: React resets a form
  // after its action runs, which would wipe what the user typed whenever the
  // server returns an error.
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!passwordsMatch) {
      setShowMismatch(true);
      confirmRef.current?.focus();
      return;
    }
    const formData = new FormData(e.currentTarget);
    startTransition(() => action(formData));
  };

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
    <form onSubmit={handleSubmit}>
      <input type='hidden' name='callbackUrl' value={callbackUrl} />
      <div className='space-y-6'>
        <div>
          <Label htmlFor='name'>Name</Label>
          <Input
            id='name'
            name='name'
            type='text'
            required
            minLength={3}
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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby='password-rules'
          />
          <PasswordRules id='password-rules' value={password} />
        </div>
        <div>
          <Label htmlFor='confirmPassword'>Confirm Password</Label>
          <Input
            ref={confirmRef}
            id='confirmPassword'
            name='confirmPassword'
            type='password'
            required
            autoComplete='new-password'
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() => setShowMismatch(confirmPassword !== '')}
            aria-invalid={mismatch || undefined}
            aria-describedby='confirmPassword-status'
          />
          <p
            id='confirmPassword-status'
            aria-live='polite'
            className={cn(
              'mt-1 flex items-center gap-1 text-xs',
              mismatch ? 'text-destructive' : 'text-brand-teal'
            )}
          >
            {mismatch && "Passwords don't match"}
            {matched && (
              <>
                <CheckIcon className='size-3.5' />
                Passwords match
              </>
            )}
          </p>
        </div>
        <div>
          <Button
            type='submit'
            disabled={pending || !matched || !passwordValid}
            className='w-full'
            variant='default'
          >
            {pending ? 'Submitting...' : 'Sign Up'}
          </Button>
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
