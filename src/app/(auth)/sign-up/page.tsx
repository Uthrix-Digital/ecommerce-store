import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SignUpForm from '@/features/auth/components/sign-up-form';
import GoogleSignInButton from '@/features/auth/components/google-sign-in-button';
import AuthCard from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { isGoogleEnabled } from '@/lib/auth';
import { safeRedirectPath } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Sign Up',
};

const SignUpPage = async (props: {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}) => {
  const { callbackUrl } = await props.searchParams;
  const target = safeRedirectPath(callbackUrl);

  const session = await getSession();

  if (session) {
    return redirect(target);
  }

  return (
    <AuthCard
      title='Create Account'
      description='Enter your information below to sign up'
    >
      {isGoogleEnabled && <GoogleSignInButton callbackUrl={target} />}
      <SignUpForm />
    </AuthCard>
  );
};

export default SignUpPage;
