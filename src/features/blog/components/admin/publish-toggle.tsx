'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { setBlogPostPublished } from '@/features/blog/actions';

// Publishes a draft or moves a post back to drafts straight from the list
const PublishToggle = ({
  id,
  isPublished,
}: {
  id: string;
  isPublished: boolean;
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
          const res = await setBlogPostPublished(id, !isPublished);
          toast({
            variant: res.success ? 'default' : 'destructive',
            description: res.message,
          });
        })
      }
    >
      {isPublished ? 'Unpublish' : 'Publish'}
    </Button>
  );
};

export default PublishToggle;
