'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

// Shows or hides a hero slide, gallery photo, featured banner or side card on
// the home page straight from its admin list
const ActiveToggle = ({
  id,
  isActive,
  action,
}: {
  id: string;
  isActive: boolean;
  action: (
    id: string,
    isActive: boolean
  ) => Promise<{ success: boolean; message: string }>;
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
          const res = await action(id, !isActive);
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

export default ActiveToggle;
