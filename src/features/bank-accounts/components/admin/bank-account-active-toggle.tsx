'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { setBankAccountActive } from '@/features/bank-accounts/actions';

// Shows or hides an account at checkout straight from the list
const BankAccountActiveToggle = ({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) => {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <Button
      type='button'
      size='sm'
      variant='outline'
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const res = await setBankAccountActive(id, !isActive);
          toast({
            variant: res.success ? 'default' : 'destructive',
            description: res.message,
          });
        })
      }
    >
      {isActive ? 'Hide' : 'Show'}
    </Button>
  );
};

export default BankAccountActiveToggle;
