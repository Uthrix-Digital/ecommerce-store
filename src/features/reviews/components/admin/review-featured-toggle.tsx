'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { setReviewFeatured } from '@/features/reviews/actions';

// Adds a review to, or removes it from, the home page carousel from the list
const ReviewFeaturedToggle = ({
  id,
  isFeatured,
}: {
  id: string;
  isFeatured: boolean;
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
          const res = await setReviewFeatured(id, !isFeatured);
          toast({
            variant: res.success ? 'default' : 'destructive',
            description: res.message,
          });
        })
      }
    >
      {isFeatured ? 'Remove from home' : 'Show on home'}
    </Button>
  );
};

export default ReviewFeaturedToggle;
