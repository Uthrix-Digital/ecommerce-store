import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { siteConfig } from '@/config/site';

// Logo, title and description around an auth page's content
const AuthCard = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) => {
  return (
    <div className='w-full max-w-md mx-auto'>
      <Card>
        <CardHeader className='space-y-4'>
          <Link href='/' className='flex-center'>
            <Image
              src='/images/logo.svg'
              width={100}
              height={100}
              alt={`${siteConfig.name} logo`}
              priority={true}
              className='h-[60px] w-auto md:h-[76px]'
            />
          </Link>
          <CardTitle className='text-center'>{title}</CardTitle>
          <CardDescription className='text-center'>
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>{children}</CardContent>
      </Card>
    </div>
  );
};

// A one-line notice above a form: success (reset done) or error
export const AuthNotice = ({
  variant,
  children,
}: {
  variant: 'success' | 'error';
  children: React.ReactNode;
}) => (
  <p
    role={variant === 'error' ? 'alert' : 'status'}
    className={
      variant === 'error'
        ? 'rounded-md bg-destructive/10 p-3 text-center text-sm text-destructive'
        : 'rounded-md bg-muted p-3 text-center text-sm'
    }
  >
    {children}
  </p>
);

export default AuthCard;
