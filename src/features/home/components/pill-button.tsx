import Link from 'next/link';
import { cn } from '@/lib/utils';

// Yellow "Shop now" call-to-action from the design
const PillButton = ({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-brand-teal font-bold text-white transition-transform hover:-translate-y-0.5 hover:shadow-md',
        className
      )}
    >
      {children}
    </Link>
  );
};

export default PillButton;
