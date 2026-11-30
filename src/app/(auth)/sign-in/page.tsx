import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CredentialsSignInForm from '@/features/auth/components/credentials-signin-form';
import GoogleSignInButton from '@/features/auth/components/google-sign-in-button';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { isGoogleEnabled } from '@/lib/auth';
import { safeRedirectPath } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Sign In',
};

const SignInPage = async (props: {
  searchParams: Promise<{
    callbackUrl?: string;
    reset?: string;
    error?: string;
  }>;
}) => {
  const { callbackUrl, reset, error } = await props.searchParams;
  const target = safeRedirectPath(callbackUrl);

  const session = await getSession();

  if (session) {
    return redirect(target);
  }

  return (
    <AuthCard title='Sign In' description='Sign in to your account'>
      {reset === 'success' && (
        <AuthNotice variant='success'>
          Your password was changed. Sign in with your new password.
        </AuthNotice>
      )}
      {error && (
        <AuthNotice variant='error'>
          {error === 'google'
            ? "Google sign-in didn't work. Please try again."
            : 'Sign-in failed. Please try again.'}
        </AuthNotice>
      )}
      {isGoogleEnabled && <GoogleSignInButton callbackUrl={target} />}
      <CredentialsSignInForm />
    </AuthCard>
  );
};

export default SignInPage;
