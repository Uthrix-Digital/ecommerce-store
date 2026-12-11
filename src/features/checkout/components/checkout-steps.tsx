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
                active ? 'text-brand-teal' : done ? 'text-brand-ink' : 'text-brand-gray'
              )}
            >
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border-2 text-xs',
                  active && 'border-brand-teal bg-brand-teal text-white',
                  done && 'border-brand-teal text-brand-teal',
                  !active && !done && 'border-brand-line'
                )}
              >
                {done ? <Check className='size-4' /> : index + 1}
              </span>
              {/* Phones: only the current step is named, so it fits a line */}
              <span className={cn(!active && 'sr-only sm:not-sr-only')}>
                {step}
              </span>
            </li>
            {index < STEPS.length - 1 && (
              <li
                aria-hidden
                className='h-0.5 w-4 bg-brand-line max-sm:shrink-0 sm:w-10'
              />
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
};

export default CheckoutSteps;
