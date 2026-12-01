'use client';

import { useRef, useTransition } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { uploadProductImage } from '@/features/products/actions';

// Picks an image and uploads it to Neon Object Storage through a server
// action. Calls onUploaded with the stored file's URL.
const ImageUpload = ({
  onUploaded,
  label = 'Upload image',
}: {
  onUploaded: (url: string) => void;
  label?: string;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    startTransition(async () => {
      const res = await uploadProductImage(formData);
      if (!res.success || !res.url) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      onUploaded(res.url);
    });
  };

  return (
    <>
      <input
        ref={inputRef}
        type='file'
        accept='image/jpeg,image/png,image/webp,image/gif,image/avif'
        className='hidden'
        onChange={handleChange}
      />
      <Button
        type='button'
        variant='outline'
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
      >
        {isPending ? (
          <Loader2 className='w-4 h-4 animate-spin' />
        ) : (
          <ImagePlus className='w-4 h-4' />
        )}
        {isPending ? 'Uploading…' : label}
      </Button>
    </>
  );
};

export default ImageUpload;
