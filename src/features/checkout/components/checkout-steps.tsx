import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = ['Sign in', 'Delivery info', 'Payment', 'Place order'];

const CheckoutSteps = ({ current = 0 }) => {
  return (
    <ol className='flex flex-wrap items-center gap-x-3 gap-y-3'>
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <React.Fragment key={step}>
            <li
              aria-current={active ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2 text-sm font-semibold',
                active ? 'text-brand-blue' : done ? 'text-brand-ink' : 'text-brand-gray'
              )}
            >
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border-2 text-xs',
                  active && 'border-brand-blue bg-brand-blue text-white',
                  done && 'border-brand-blue text-brand-blue',
                  !active && !done && 'border-brand-line'
                )}
              >
                {done ? <Check className='size-4' /> : index + 1}
              </span>
              {step}
            </li>
            {index < STEPS.length - 1 && (
              <li aria-hidden className='hidden h-0.5 w-10 bg-brand-line sm:block' />
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
};

export default CheckoutSteps;
