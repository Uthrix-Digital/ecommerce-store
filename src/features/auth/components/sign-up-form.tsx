'use client';

import PasswordInput from '@/components/shared/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUpDefaultValues } from '@/features/auth/defaults';
import Link from 'next/link';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';
import { signUpUser } from '@/features/auth/actions';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { CheckIcon, MailCheckIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import PasswordRules from '@/features/auth/components/password-rules';
import { meetsPasswordRules } from '@/features/auth/schemas';
import { z } from 'zod';

// Same rules as signUpFormSchema, worded for the field they sit under
const emailFormat = z.string().email();
const fieldError = {
  name: (value: string) => {
    if (!value.trim()) return 'Enter your name';
    if (value.length < 3) return 'Name must be at least 3 characters';
  },
  email: (value: string) => {
    if (!value.trim()) return 'Enter your email address';
    if (!emailFormat.safeParse(value).success) {
      return 'Enter a valid email address';
    }
  },
};

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} className='mt-1 text-xs text-destructive'>
      {message}
    </p>
  ) : null;

const SignUpForm = () => {
  const [data, action, pending] = useActionState(signUpUser, {
    success: false,
    message: '',
  });

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const signInHref = `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  const router = useRouter();
  const { toast } = useToast();

  // Each submission returns a new state object: toast its error once
  useEffect(() => {
    if (data.success || !data.message) return;
    toast({
      variant: 'destructive',
      description: data.emailTaken
        ? `${data.message} Sign in instead, or use another email.`
        : data.message,
      action: data.emailTaken ? (
        <ToastAction altText='Sign in' onClick={() => router.push(signInHref)}>
          Sign in
        </ToastAction>
      ) : undefined,
    });
  }, [data, toast, router, signInHref]);

  const [name, setName] = useState(signUpDefaultValues.name);
  const [email, setEmail] = useState(signUpDefaultValues.email);
  // A field shows its error once the user has left it or tried to submit,
  // then updates as they type
  const [touched, setTouched] = useState({ name: false, email: false });
  const nameError = touched.name ? fieldError.name(name) : undefined;
  const emailError = touched.email ? fieldError.email(email) : undefined;
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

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
    setTouched({ name: true, email: true });
    if (fieldError.name(name)) return nameRef.current?.focus();
    if (fieldError.email(email)) return emailRef.current?.focus();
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

  // noValidate: errors show in red under each field instead of the browser's
  // popups
  return (
    <form onSubmit={handleSubmit} noValidate>
      <input type='hidden' name='callbackUrl' value={callbackUrl} />
      <div className='space-y-6'>
        <div>
          <Label htmlFor='name'>Name</Label>
          <Input
            id='name'
            name='name'
            type='text'
            ref={nameRef}
            autoComplete='name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            aria-invalid={!!nameError || undefined}
            aria-describedby={nameError ? 'name-error' : undefined}
          />
          <FieldError id='name-error' message={nameError} />
        </div>
        <div>
          <Label htmlFor='email'>Email</Label>
          <Input
            id='email'
            name='email'
            type='email'
            ref={emailRef}
            autoComplete='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            aria-invalid={!!emailError || undefined}
            aria-describedby={emailError ? 'email-error' : undefined}
          />
          <FieldError id='email-error' message={emailError} />
        </div>
        <div>
          <Label htmlFor='password'>Password</Label>
          <PasswordInput
            id='password'
            name='password'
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
          <PasswordInput
            ref={confirmRef}
            id='confirmPassword'
            name='confirmPassword'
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

        <div className='text-sm text-center text-muted-foreground'>
          Already have an account?{' '}
          <Link href={signInHref} className='link'>
            Sign In
          </Link>
        </div>
      </div>
    </form>
  );
};

export default SignUpForm;
