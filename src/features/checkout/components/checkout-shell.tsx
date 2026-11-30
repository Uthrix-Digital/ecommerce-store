import Breadcrumbs, { Crumb } from '@/components/shared/breadcrumbs';
import CheckoutSteps from '@/features/checkout/components/checkout-steps';

// Breadcrumbs + page heading + (optional) step indicator for checkout pages
const CheckoutShell = ({
  title = 'Check out',
  crumbs = [{ label: 'Home', href: '/' }, { label: 'Checkout' }],
  step,
  children,
}: {
  title?: string;
  crumbs?: Crumb[];
  step?: number;
  children: React.ReactNode;
}) => {
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className='wrapper flex flex-col gap-8 !pb-20 !pt-10'>
        <div className='flex flex-col gap-5'>
          <h1 className='section-title'>{title}</h1>
          {step !== undefined && <CheckoutSteps current={step} />}
        </div>
        {children}
      </div>
    </>
  );
};

export default CheckoutShell;
