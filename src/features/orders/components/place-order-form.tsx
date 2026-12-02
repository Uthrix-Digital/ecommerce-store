'use client';

import { useRouter } from 'next/navigation';
import { Loader } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { createOrder } from '@/features/orders/actions';

const PlaceOrderForm = () => {
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const res = await createOrder();

    if (res.redirectTo) {
      router.push(res.redirectTo);
    }
  };

  const PlaceOrderButton = () => {
    const { pending } = useFormStatus();
    return (
      <button
        disabled={pending}
        className='flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-blue md:h-[38px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-70'
      >
        {pending && <Loader className='size-4 animate-spin' />}
        Place order
      </button>
    );
  };

  return (
    <form onSubmit={handleSubmit} className='w-full'>
      <PlaceOrderButton />
    </form>
  );
};

export default PlaceOrderForm;
