// Phone numbers are stored in E.164 (+94771234567). Sri Lanka is the store's
// country, so a number without a country code is read as Sri Lankan.

export const DEFAULT_COUNTRY_CODE = '94';

// Sri Lankan numbers are 9 digits after the country code. Mobiles start
// with 7 (070–078); landlines (011…, 081…) can't receive an SMS code but
// are still valid for a courier to call.
const LK_NATIONAL = /^[1-9]\d{8}$/;
const LK_MOBILE = /^7[0-8]\d{7}$/;
// E.164: + then up to 15 digits, no leading zero
const E164 = /^\+[1-9]\d{6,14}$/;

/**
 * Normalise what a customer typed to E.164, or null when it isn't a phone
 * number. Accepts spaces, dashes, dots and brackets, and for Sri Lanka:
 * 0771234567, 771234567, 94771234567, +94771234567 and 0094771234567.
 */
export function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  // Only digits, separators and one leading + are allowed
  if (!/^\+?[\d\s\-().]+$/.test(trimmed)) return null;

  let digits = trimmed.replace(/\D/g, '');
  const hasPlus = trimmed.startsWith('+');

  if (!hasPlus && digits.startsWith('00')) {
    // International prefix: 0094… → +94…
    digits = digits.slice(2);
  } else if (!hasPlus) {
    if (digits.startsWith('0')) {
      // National format: 077 123 4567
      digits = DEFAULT_COUNTRY_CODE + digits.slice(1);
    } else if (!digits.startsWith(DEFAULT_COUNTRY_CODE) || digits.length < 11) {
      // 771234567 (no trunk 0)
      digits = DEFAULT_COUNTRY_CODE + digits;
    }
  }

  if (digits.startsWith(DEFAULT_COUNTRY_CODE)) {
    const national = digits.slice(DEFAULT_COUNTRY_CODE.length);
    return LK_NATIONAL.test(national) ? `+${digits}` : null;
  }

  const e164 = `+${digits}`;
  return E164.test(e164) ? e164 : null;
}

/** True when an SMS can be sent to this (normalised) number */
export function isSmsCapable(e164: string): boolean {
  if (e164.startsWith(`+${DEFAULT_COUNTRY_CODE}`)) {
    return LK_MOBILE.test(e164.slice(DEFAULT_COUNTRY_CODE.length + 1));
  }
  return E164.test(e164);
}

/** +94771234567 → +94 77 123 4567; other countries are left as they are */
export function formatPhone(e164: string): string {
  const lk = e164.match(/^\+94(\d{2})(\d{3})(\d{4})$/);
  return lk ? `+94 ${lk[1]} ${lk[2]} ${lk[3]}` : e164;
}

/** For a tel: link */
export function phoneHref(e164: string): string {
  return `tel:${e164}`;
}

/** A WhatsApp chat link (wa.me wants the number as digits only) */
export function whatsappHref(e164: string, text?: string): string {
  const base = `https://wa.me/${e164.replace(/\D/g, '')}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
