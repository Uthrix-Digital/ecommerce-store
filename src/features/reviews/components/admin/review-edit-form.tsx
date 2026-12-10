'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { updateReviewSchema } from '@/features/reviews/schemas';
import { updateReview } from '@/features/reviews/actions';
import { UpdateReviewInput } from '@/features/reviews/types';
import {
  DISPLAY_NAME_MAX,
  FEATURED_QUOTE_MAX,
} from '@/features/reviews/constants';

// Admin edit of one review: the customer's text, and how (and whether) it
// shows in the home page carousel
const ReviewEditForm = ({
  review,
  defaultName,
}: {
  review: UpdateReviewInput & { id: string };
  // What the carousel shows when Display name is left blank
  defaultName: string;
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<UpdateReviewInput>({
    resolver: zodResolver(updateReviewSchema),
    defaultValues: {
      ...review,
      featuredQuote: review.featuredQuote ?? '',
      displayName: review.displayName ?? '',
    },
  });

  const quote = form.watch('featuredQuote') ?? '';

  const onSubmit = (values: UpdateReviewInput) => {
    startTransition(async () => {
      const res = await updateReview({ ...values, id: review.id });

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/reviews');
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <section className='space-y-5'>
          <h2 className='h3-bold'>Review</h2>
          <FormField
            control={form.control}
            name='title'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='description'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Review text</FormLabel>
                <FormControl>
                  <Textarea rows={5} className='resize-y' {...field} />
                </FormControl>
                <FormDescription>
                  Shown on the product page. Fix typos, but keep the
                  customer&apos;s meaning.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        <section className='space-y-5'>
          <h2 className='h3-bold'>Home page carousel</h2>
          <FormField
            control={form.control}
            name='isFeatured'
            render={({ field }) => (
              <FormItem className='flex flex-row items-center gap-2 space-y-0'>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                  />
                </FormControl>
                <FormLabel>Show on the home page</FormLabel>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='featuredQuote'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Home page quote (optional)</FormLabel>
                <FormControl>
                  <Textarea
                    rows={3}
                    maxLength={FEATURED_QUOTE_MAX}
                    placeholder='Leave blank to use the review text'
                    className='resize-y'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormDescription>
                  A shorter excerpt for the carousel card, which fits about
                  three lines. {quote.length}/{FEATURED_QUOTE_MAX}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className='grid gap-5 md:grid-cols-2'>
            <FormField
              control={form.control}
              name='displayName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Display name (optional)</FormLabel>
                  <FormControl>
                    <Input
                      maxLength={DISPLAY_NAME_MAX}
                      placeholder={defaultName}
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormDescription>
                    Blank shows &quot;{defaultName}&quot;.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='featuredPosition'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Position</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      min={0}
                      step={1}
                      {...field}
                      value={String(field.value ?? '')}
                    />
                  </FormControl>
                  <FormDescription>Lower numbers show first.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        <Button type='submit' size='lg' disabled={isPending} className='w-full'>
          {isPending ? 'Saving…' : 'Save review'}
        </Button>
      </form>
    </Form>
  );
};

export default ReviewEditForm;
