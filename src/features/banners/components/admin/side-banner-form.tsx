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
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import ImageUpload from '@/features/products/components/image-upload';
import ImagePreview, {
  px,
} from '@/features/banners/components/admin/image-preview';
import {
  insertSideBannerSchema,
  SIDE_BANNER_SIDES,
} from '@/features/banners/schemas';
import { sideBannerDefaultValues } from '@/features/banners/defaults';
import { SideBannerInput } from '@/features/banners/types';
import {
  SIDE_BANNER_SIDE_LABELS,
  SIDE_BANNER_SIZE,
} from '@/features/banners/constants';
import {
  createSideBanner,
  updateSideBanner,
  uploadBannerImage,
} from '@/features/banners/actions';

const SideBannerForm = ({
  banner,
}: {
  banner?: SideBannerInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<SideBannerInput>({
    resolver: zodResolver(insertSideBannerSchema),
    defaultValues: banner
      ? { ...banner, link: banner.link ?? '' }
      : sideBannerDefaultValues,
  });

  const image = form.watch('image');

  const onSubmit = (values: SideBannerInput) => {
    startTransition(async () => {
      const res = banner
        ? await updateSideBanner({ ...values, id: banner.id })
        : await createSideBanner(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/banners/side');
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <FormField
          control={form.control}
          name='image'
          render={() => (
            <FormItem>
              <FormLabel>Card image</FormLabel>
              <FormDescription>
                A tall card beside the hero, shown only on very wide screens
                (1680px and up). Upload {px(SIDE_BANNER_SIZE)} and keep text and
                faces near the middle: narrower screens crop the sides.
              </FormDescription>
              {image ? (
                <ImagePreview
                  src={image}
                  label='card image'
                  className='aspect-[560/1040] max-w-[200px]'
                  onRemove={() =>
                    form.setValue('image', '', { shouldValidate: true })
                  }
                />
              ) : (
                <FormControl>
                  <div>
                    <ImageUpload
                      label='Upload image'
                      upload={uploadBannerImage}
                      onUploaded={(url) =>
                        form.setValue('image', url, { shouldValidate: true })
                      }
                    />
                  </div>
                </FormControl>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='side'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Side</FormLabel>
              <FormControl>
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className='flex flex-col gap-2 md:flex-row md:gap-6'
                >
                  {SIDE_BANNER_SIDES.map((side) => (
                    <FormItem
                      key={side}
                      className='flex items-center gap-2 space-y-0'
                    >
                      <FormControl>
                        <RadioGroupItem value={side} />
                      </FormControl>
                      <FormLabel className='font-normal'>
                        {SIDE_BANNER_SIDE_LABELS[side]}
                      </FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className='grid gap-5 md:grid-cols-2'>
          <FormField
            control={form.control}
            name='alt'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input
                    placeholder='e.g. Christmas gift sale, up to 30% off'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Says what the card shows, for screen readers and search
                  engines; put any text you want printed in the image itself.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='link'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Link (optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder='/search?category=toys'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormDescription>
                  Where the card goes when clicked: a store path or a full
                  https:// URL.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='position'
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
                <FormDescription>
                  With several live cards on one side, the lowest number shows.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='isActive'
            render={({ field }) => (
              <FormItem className='flex flex-row items-center gap-2 space-y-0 self-center'>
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
        </div>

        <Button type='submit' size='lg' disabled={isPending} className='w-full'>
          {isPending ? 'Saving…' : banner ? 'Update card' : 'Add card'}
        </Button>
      </form>
    </Form>
  );
};

export default SideBannerForm;
