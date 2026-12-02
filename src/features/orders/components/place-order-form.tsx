'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader, WifiOff } from 'lucide-react';
import { createOrder } from '@/features/orders/actions';
import { useIsOffline } from '@/features/pwa/use-offline';
import { useToast } from '@/hooks/use-toast';

const PlaceOrderForm = () => {
  const router = useRouter();
  const { toast } = useToast();
  const offline = useIsOffline();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (offline) return;

    startTransition(async () => {
      const res = await createOrder();
      if (res.redirectTo) {
        router.push(res.redirectTo);
      } else if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className='w-full'>
      {/* Disabled while the order is being placed (no double orders) and
          while offline (it could not reach the store) */}
      <button
        disabled={isPending || offline}
        className='flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70 md:h-[38px]'
      >
        {isPending && <Loader className='size-4 animate-spin' />}
        {offline && !isPending && <WifiOff className='size-4' />}
        {offline && !isPending ? 'Waiting for connection…' : 'Place order'}
      </button>
    </form>
  );
};

export default PlaceOrderForm;
