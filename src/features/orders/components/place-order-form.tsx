'use client';

import { useRouter } from 'next/navigation';
import { Loader, WifiOff } from 'lucide-react';
import { createOrder } from '@/features/orders/actions';
import { useIsOffline } from '@/features/pwa/use-offline';
import { useToast } from '@/hooks/use-toast';
import { isBankTransfer } from '@/features/checkout/payment-methods';
import { paymentProofError } from '@/features/checkout/bank-transfer';
import { usePlaceOrder } from '@/features/orders/components/place-order-provider';

const PlaceOrderForm = () => {
  const router = useRouter();
  const { toast } = useToast();
  const offline = useIsOffline();
  const { paymentMethod, slip, sentOnWhatsApp, isPending, startTransition } =
    usePlaceOrder();

  // A bank transfer needs the slip uploaded or sent on WhatsApp first.
  // createOrder checks the same rule on the server.
  const proofError = isBankTransfer(paymentMethod)
    ? paymentProofError({ slip, sentOnWhatsApp })
    : null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (offline || isPending) return;
    if (proofError) {
      toast({ variant: 'destructive', description: proofError });
      return;
    }

    const formData = new FormData();
    formData.set('paymentMethod', paymentMethod);
    if (isBankTransfer(paymentMethod)) {
      formData.set('slipSentOnWhatsApp', String(sentOnWhatsApp));
      if (slip) formData.set('paymentSlip', slip);
    }

    startTransition(async () => {
      const res = await createOrder(formData);
      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
      }
      if (res.redirectTo) {
        router.push(res.redirectTo);
        // Sent back to this page (the payment method changed): show the
        // current state
        if (res.redirectTo === '/place-order') router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className='flex w-full flex-col gap-2'>
      {proofError && (
        <p
          id='place-order-hint'
          className='text-center text-xs text-brand-ink2'
        >
          {proofError}
        </p>
      )}
      {/* Disabled while the order is being placed (no double orders), while
          offline (it could not reach the store) and until a bank transfer
          has its slip */}
      <button
        disabled={isPending || offline || !!proofError}
        aria-describedby={proofError ? 'place-order-hint' : undefined}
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
