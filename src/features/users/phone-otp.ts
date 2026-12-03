// Rules for the phone verification code. Pure (no database, no clock of its
// own), so they can be tested; features/users/phone.ts applies them.

export const OTP_LENGTH = 6;
/** How long a code is valid */
export const OTP_TTL_MS = 5 * 60 * 1000;
/** Wrong guesses before the code is thrown away */
export const OTP_MAX_ATTEMPTS = 5;
/** Wait between two codes for the same account */
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
/** Codes one account may request per hour */
export const OTP_MAX_SENDS_PER_USER_HOUR = 5;
/** Codes one phone number may receive per day, whichever account asks */
export const OTP_MAX_SENDS_PER_NUMBER_DAY = 10;

export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

// Verification.identifier prefixes. The pending code is one row per user;
// every send also leaves a log row per number, kept for a day, that the
// rate limits count (in the database, so they hold across server instances).
export const otpIdentifier = (userId: string) => `phone-otp:${userId}`;
export const otpSendLogIdentifier = (e164: string) => `phone-otp-sent:${e164}`;
export const OTP_IDENTIFIER_PREFIX = 'phone-otp';

/** What a pending code row stores in Verification.value (as JSON) */
export type OtpRecord = {
  /** HMAC of the code; the code itself is never stored */
  hash: string;
  /** The number the code was sent to */
  phone: string;
  /** Wrong guesses so far */
  attempts: number;
};

export type SendCheck =
  | { ok: true }
  | {
      ok: false;
      reason: 'cooldown' | 'user_limit' | 'number_limit';
      /** Seconds until a new code may be sent */
      retryAfter: number;
      message: string;
    };

const seconds = (ms: number) => Math.max(1, Math.ceil(ms / 1000));

/**
 * May a new code be sent now?
 * - lastSentAt: the account's latest send (any number)
 * - userSendsLastHour: the account's sends in the past hour, oldest first
 * - numberSendsLastDay: sends to this number in the past day, oldest first
 */
export function checkCanSend({
  now,
  lastSentAt,
  userSendsLastHour,
  numberSendsLastDay,
}: {
  now: Date;
  lastSentAt: Date | null;
  userSendsLastHour: Date[];
  numberSendsLastDay: Date[];
}): SendCheck {
  const t = now.getTime();

  if (lastSentAt) {
    const wait = lastSentAt.getTime() + OTP_RESEND_COOLDOWN_MS - t;
    if (wait > 0) {
      const retryAfter = seconds(wait);
      return {
        ok: false,
        reason: 'cooldown',
        retryAfter,
        message: `Please wait ${retryAfter}s before asking for a new code`,
      };
    }
  }

  if (userSendsLastHour.length >= OTP_MAX_SENDS_PER_USER_HOUR) {
    const oldest = userSendsLastHour[0].getTime();
    return {
      ok: false,
      reason: 'user_limit',
      retryAfter: seconds(oldest + HOUR_MS - t),
      message: 'Too many codes requested. Please try again in an hour.',
    };
  }

  if (numberSendsLastDay.length >= OTP_MAX_SENDS_PER_NUMBER_DAY) {
    const oldest = numberSendsLastDay[0].getTime();
    return {
      ok: false,
      reason: 'number_limit',
      retryAfter: seconds(oldest + DAY_MS - t),
      message: 'Too many codes sent to this number. Please try again tomorrow.',
    };
  }

  return { ok: true };
}

export type CodeCheck =
  | { ok: true }
  | {
      ok: false;
      reason:
        | 'missing'
        | 'expired'
        | 'number_changed'
        | 'too_many_attempts'
        | 'wrong';
      /** The pending code is spent and should be deleted */
      discard: boolean;
      /** Guesses left on the pending code (when it is kept) */
      attemptsLeft?: number;
      message: string;
    };

/**
 * Check a submitted code against the pending one.
 * codeMatches: whether the submitted code's HMAC equals record.hash
 */
export function checkCode({
  record,
  expiresAt,
  now,
  currentPhone,
  codeMatches,
}: {
  record: OtpRecord | null;
  expiresAt: Date | null;
  now: Date;
  currentPhone: string | null;
  codeMatches: boolean;
}): CodeCheck {
  if (!record || !expiresAt) {
    return {
      ok: false,
      reason: 'missing',
      discard: false,
      message: 'No code is pending. Ask for a new code.',
    };
  }
  if (expiresAt.getTime() <= now.getTime()) {
    return {
      ok: false,
      reason: 'expired',
      discard: true,
      message: 'That code has expired. Ask for a new code.',
    };
  }
  if (record.phone !== currentPhone) {
    return {
      ok: false,
      reason: 'number_changed',
      discard: true,
      message: 'Your phone number changed. Ask for a new code.',
    };
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      reason: 'too_many_attempts',
      discard: true,
      message: 'Too many wrong codes. Ask for a new code.',
    };
  }
  if (!codeMatches) {
    const attemptsLeft = OTP_MAX_ATTEMPTS - record.attempts - 1;
    return attemptsLeft > 0
      ? {
          ok: false,
          reason: 'wrong',
          discard: false,
          attemptsLeft,
          message: `That code is not right. ${attemptsLeft} ${
            attemptsLeft === 1 ? 'try' : 'tries'
          } left.`,
        }
      : {
          ok: false,
          reason: 'too_many_attempts',
          discard: true,
          attemptsLeft: 0,
          message: 'Too many wrong codes. Ask for a new code.',
        };
  }
  return { ok: true };
}

/** Parse Verification.value; null when it isn't a code record */
export function parseOtpRecord(value: string): OtpRecord | null {
  try {
    const data = JSON.parse(value);
    if (
      typeof data?.hash === 'string' &&
      typeof data?.phone === 'string' &&
      typeof data?.attempts === 'number'
    ) {
      return { hash: data.hash, phone: data.phone, attempts: data.attempts };
    }
  } catch {}
  return null;
}
