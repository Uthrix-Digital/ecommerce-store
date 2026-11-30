import { cn } from '@/lib/utils';

// Bordered panel used for "Delivery info", "Payment" and "Your order"
const CheckoutCard = ({
  title,
  subtitle,
  action,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <section
      className={cn(
        'flex flex-col gap-6 rounded-[10px] border border-brand-line px-4 py-6 md:px-[15px]',
        className
      )}
    >
      <div className='flex items-start justify-between gap-4'>
        <div className='flex flex-col gap-2'>
          <h2 className='font-heading text-[22px] font-bold leading-[1.2] text-brand-ink'>
            {title}
          </h2>
          {subtitle && <p className='text-sm text-brand-ink2'>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};

export default CheckoutCard;
