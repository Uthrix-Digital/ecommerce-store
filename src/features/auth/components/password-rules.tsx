import { CheckIcon, CircleIcon } from 'lucide-react';
import { PASSWORD_RULES } from '@/features/auth/schemas';
import { cn } from '@/lib/utils';

// Live checklist of the new-password rules: each turns green once met
const PasswordRules = ({ value, id }: { value: string; id?: string }) => (
  <ul id={id} className='mt-1.5 space-y-0.5 text-xs' aria-live='polite'>
    {PASSWORD_RULES.map((rule) => {
      const met = rule.test(value);
      return (
        <li
          key={rule.label}
          className={cn(
            'flex items-center gap-1.5',
            met ? 'text-brand-teal' : 'text-muted-foreground'
          )}
        >
          {met ? (
            <CheckIcon className='size-3.5' />
          ) : (
            <CircleIcon className='size-2 mx-[3px]' />
          )}
          {rule.label}
          <span className='sr-only'>{met ? '(done)' : '(not yet)'}</span>
        </li>
      );
    })}
  </ul>
);

export default PasswordRules;
