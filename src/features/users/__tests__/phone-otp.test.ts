import {
  DAY_MS,
  HOUR_MS,
  OTP_MAX_ATTEMPTS,
  OTP_MAX_SENDS_PER_NUMBER_DAY,
  OTP_MAX_SENDS_PER_USER_HOUR,
  OTP_RESEND_COOLDOWN_MS,
  checkCanSend,
  checkCode,
  parseOtpRecord,
  type OtpRecord,
} from '@/features/users/phone-otp';

const now = new Date('2026-12-03T10:00:00Z');
const ago = (ms: number) => new Date(now.getTime() - ms);
// n send times, oldest first, the oldest `startAgo` ms ago
const times = (n: number, startAgo: number) =>
  Array.from({ length: n }, (_, i) => ago(startAgo - i * 1000));

describe('checkCanSend', () => {
  it('allows the first code', () => {
    expect(
      checkCanSend({
        now,
        lastSentAt: null,
        userSendsLastHour: [],
        numberSendsLastDay: [],
      })
    ).toEqual({ ok: true });
  });

  it('enforces the resend cooldown', () => {
    const res = checkCanSend({
      now,
      lastSentAt: ago(20_000),
      userSendsLastHour: [ago(20_000)],
      numberSendsLastDay: [ago(20_000)],
    });
    expect(res).toMatchObject({ ok: false, reason: 'cooldown' });
    if (!res.ok) {
      expect(res.retryAfter).toBe((OTP_RESEND_COOLDOWN_MS - 20_000) / 1000);
    }
  });

  it('allows a resend once the cooldown has passed', () => {
    const last = ago(OTP_RESEND_COOLDOWN_MS);
    expect(
      checkCanSend({
        now,
        lastSentAt: last,
        userSendsLastHour: [last],
        numberSendsLastDay: [last],
      }).ok
    ).toBe(true);
  });

  it('limits codes per account per hour', () => {
    const sends = times(OTP_MAX_SENDS_PER_USER_HOUR, 30 * 60 * 1000);
    const res = checkCanSend({
      now,
      lastSentAt: ago(5 * 60 * 1000),
      userSendsLastHour: sends,
      numberSendsLastDay: sends,
    });
    expect(res).toMatchObject({ ok: false, reason: 'user_limit' });
    // Free again when the oldest send is an hour old
    if (!res.ok) {
      expect(res.retryAfter).toBe((HOUR_MS - 30 * 60 * 1000) / 1000);
    }
  });

  it('limits codes per phone number per day, across accounts', () => {
    const res = checkCanSend({
      now,
      lastSentAt: null, // this account never asked
      userSendsLastHour: [],
      numberSendsLastDay: times(OTP_MAX_SENDS_PER_NUMBER_DAY, 2 * HOUR_MS),
    });
    expect(res).toMatchObject({ ok: false, reason: 'number_limit' });
    if (!res.ok) expect(res.retryAfter).toBe((DAY_MS - 2 * HOUR_MS) / 1000);
  });
});

describe('checkCode', () => {
  const phone = '+94771234567';
  const record: OtpRecord = { hash: 'abc', phone, attempts: 0 };
  const expiresAt = new Date(now.getTime() + 60_000);
  const base = { record, expiresAt, now, currentPhone: phone };

  it('accepts the right code', () => {
    expect(checkCode({ ...base, codeMatches: true })).toEqual({ ok: true });
  });

  it('needs a pending code', () => {
    expect(
      checkCode({ ...base, record: null, expiresAt: null, codeMatches: true })
    ).toMatchObject({ ok: false, reason: 'missing', discard: false });
  });

  it('rejects and discards an expired code, even if right', () => {
    expect(
      checkCode({ ...base, expiresAt: now, codeMatches: true })
    ).toMatchObject({ ok: false, reason: 'expired', discard: true });
  });

  it('rejects a code sent to a number the user has since changed', () => {
    expect(
      checkCode({ ...base, currentPhone: '+94711111111', codeMatches: true })
    ).toMatchObject({ ok: false, reason: 'number_changed', discard: true });
  });

  it('counts wrong guesses down', () => {
    expect(checkCode({ ...base, codeMatches: false })).toMatchObject({
      ok: false,
      reason: 'wrong',
      discard: false,
      attemptsLeft: OTP_MAX_ATTEMPTS - 1,
    });
  });

  it('discards the code on the last wrong guess', () => {
    expect(
      checkCode({
        ...base,
        record: { ...record, attempts: OTP_MAX_ATTEMPTS - 1 },
        codeMatches: false,
      })
    ).toMatchObject({ ok: false, reason: 'too_many_attempts', discard: true });
  });

  it('refuses even the right code once attempts are used up', () => {
    expect(
      checkCode({
        ...base,
        record: { ...record, attempts: OTP_MAX_ATTEMPTS },
        codeMatches: true,
      })
    ).toMatchObject({ ok: false, reason: 'too_many_attempts' });
  });
});

describe('parseOtpRecord', () => {
  it('reads a stored record', () => {
    expect(
      parseOtpRecord('{"hash":"h","phone":"+94771234567","attempts":2}')
    ).toEqual({ hash: 'h', phone: '+94771234567', attempts: 2 });
  });

  it('ignores anything else', () => {
    expect(parseOtpRecord('not json')).toBeNull();
    expect(parseOtpRecord('{"hash":"h"}')).toBeNull();
  });
});
