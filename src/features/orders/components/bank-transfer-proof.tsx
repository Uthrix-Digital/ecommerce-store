'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { FileText, MessageCircle, Upload, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import BankDetails from '@/features/checkout/components/bank-details';
import {
  PAYMENT_SLIP_ACCEPT,
  paymentSlipError,
  slipWhatsAppHref,
} from '@/features/checkout/bank-transfer';
import { usePlaceOrder } from '@/features/orders/components/place-order-provider';
import type { BankAccountDetails } from '@/features/bank-accounts/types';

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

// Place-order step for a bank transfer: where to pay, then the proof. The
// customer uploads the slip here, ticks that they sent it on WhatsApp, or
// both. The Place order button stays disabled until one is done.
const BankTransferProof = ({
  amount,
  bankAccounts,
}: {
  amount: string;
  bankAccounts: BankAccountDetails[];
}) => {
  const { slip, setSlip, sentOnWhatsApp, setSentOnWhatsApp, isPending } =
    usePlaceOrder();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const checkboxId = useId();
  const inputId = useId();
  const whatsapp = slipWhatsAppHref({ amount });

  // Thumbnail for image slips; the object URL is released when it changes
  useEffect(() => {
    if (!slip || !slip.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(slip);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [slip]);

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    // Reset so choosing the same file again still fires a change
    event.target.value = '';
    if (!file) return;

    const fileError = paymentSlipError(file);
    setError(fileError);
    setSlip(fileError ? null : file);
  };

  const removeSlip = () => {
    setSlip(null);
    setError(null);
    inputRef.current?.focus();
  };

  return (
    <div className='flex flex-col gap-5'>
      <ol className='flex list-decimal flex-col gap-1 pl-5 text-sm text-brand-ink2'>
        <li>Transfer the exact amount below to our bank account.</li>
        <li>
          Upload the payment slip here, or send it to us on WhatsApp, then place
          your order.
        </li>
      </ol>

      <BankDetails accounts={bankAccounts} amount={amount} />

      {whatsapp && (
        <a
          href={whatsapp}
          target='_blank'
          rel='noopener noreferrer'
          className='flex h-12 items-center justify-center gap-2 rounded-lg border border-brand-green font-semibold text-brand-green transition-colors hover:bg-brand-green/10 md:h-[38px]'
        >
          <MessageCircle className='size-4' />
          Send slip on WhatsApp
        </a>
      )}

      <div className='flex flex-col gap-2'>
        <label
          htmlFor={inputId}
          className='text-sm font-semibold text-brand-ink'
        >
          Payment slip{' '}
          <span className='font-normal text-brand-ink2'>
            (JPG, PNG, WebP or PDF, up to 4 MB)
          </span>
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type='file'
          accept={PAYMENT_SLIP_ACCEPT}
          onChange={onFileChange}
          disabled={isPending}
          className='sr-only'
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />

        {slip ? (
          <div className='flex items-center gap-3 rounded-[10px] border border-brand-line p-3'>
            {previewUrl ? (
              // A local object URL: next/image can't optimise it
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt='Payment slip preview'
                className='size-12 shrink-0 rounded-md border border-brand-line object-cover'
              />
            ) : (
              <FileText className='size-10 shrink-0 text-brand-blue' />
            )}
            <div className='flex min-w-0 flex-1 flex-col'>
              <span className='truncate text-sm font-semibold text-brand-ink'>
                {slip.name}
              </span>
              <span className='text-xs text-brand-ink2'>
                {formatSize(slip.size)}
              </span>
            </div>
            <button
              type='button'
              onClick={removeSlip}
              disabled={isPending}
              aria-label='Remove payment slip'
              className='inline-flex size-9 shrink-0 items-center justify-center rounded-md text-brand-ink2 hover:bg-brand-red/10 hover:text-brand-red disabled:opacity-50'
            >
              <X className='size-4' />
            </button>
          </div>
        ) : (
          <button
            type='button'
            onClick={() => inputRef.current?.click()}
            disabled={isPending}
            className='flex h-12 items-center justify-center gap-2 rounded-lg border border-dashed border-brand-blue font-semibold text-brand-blue transition-colors hover:bg-brand-blue/5 disabled:opacity-50 md:h-[38px]'
          >
            <Upload className='size-4' />
            Upload payment slip
          </button>
        )}

        {error && (
          <p
            id={`${inputId}-error`}
            role='alert'
            className='text-sm font-medium text-brand-red'
          >
            {error}
          </p>
        )}
      </div>

      <div className='flex items-start gap-3'>
        <Checkbox
          id={checkboxId}
          checked={sentOnWhatsApp}
          onCheckedChange={(checked) => setSentOnWhatsApp(checked === true)}
          disabled={isPending}
          className='mt-0.5 size-5 border-brand-blue data-[state=checked]:bg-brand-blue data-[state=checked]:text-white'
        />
        <label
          htmlFor={checkboxId}
          className='cursor-pointer text-sm leading-snug text-brand-ink'
        >
          I have sent the payment slip on WhatsApp
        </label>
      </div>
    </div>
  );
};

export default BankTransferProof;
