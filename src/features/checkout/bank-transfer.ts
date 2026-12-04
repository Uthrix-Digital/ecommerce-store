import { siteConfig } from '@/config/site';
import { normalizePhone, whatsappHref } from '@/lib/phone';
// Not the @/lib/utils barrel: it pulls in an ESM-only package Jest can't load
import { formatCurrency } from '@/lib/utils/format';

// Bank transfer rules shared by the checkout UI (client) and createOrder
// (server), so both accept and refuse exactly the same slips.

export const PAYMENT_SLIP_MAX_BYTES = 4 * 1024 * 1024;

// Photos and bank e-receipts. SVG and HTML are left out on purpose: they can
// carry scripts.
export const PAYMENT_SLIP_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

// For <input accept>
export const PAYMENT_SLIP_ACCEPT = Object.keys(PAYMENT_SLIP_TYPES).join(',');

// Why a chosen file can't be used as a slip, or null when it can
export function paymentSlipError(file: { type: string; size: number }) {
  if (!PAYMENT_SLIP_TYPES[file.type]) {
    return 'The slip must be a JPG, PNG, WebP image or a PDF';
  }
  if (file.size === 0) return 'The slip file is empty';
  if (file.size > PAYMENT_SLIP_MAX_BYTES) {
    return 'The slip must be 4 MB or smaller';
  }
  return null;
}

// A bank transfer order needs proof of payment: an uploaded slip, or the
// customer's word that they sent it on WhatsApp (or both).
export function paymentProofError(proof: {
  slip: { type: string; size: number } | null;
  sentOnWhatsApp: boolean;
}) {
  if (proof.slip) return paymentSlipError(proof.slip);
  if (!proof.sentOnWhatsApp) {
    return 'Upload your payment slip or confirm you sent it on WhatsApp';
  }
  return null;
}

// The store's WhatsApp chat (the customer service number), with a message
// ready to send alongside the slip
export function slipWhatsAppHref({
  amount,
  orderRef,
}: {
  amount: string;
  orderRef?: string;
}) {
  const phone = normalizePhone(siteConfig.contact.phone);
  if (!phone) return null;

  const text = orderRef
    ? `Hi ${siteConfig.name}, here is my bank transfer slip for order ${orderRef} (${formatCurrency(amount)}).`
    : `Hi ${siteConfig.name}, here is my bank transfer slip for my order (${formatCurrency(amount)}).`;

  return whatsappHref(phone, text);
}
