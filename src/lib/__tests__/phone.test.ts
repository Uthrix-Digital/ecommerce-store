import { formatPhone, isSmsCapable, normalizePhone } from '@/lib/phone';

describe('normalizePhone', () => {
  it.each([
    ['0771234567', '+94771234567'],
    ['077 123 4567', '+94771234567'],
    ['077-123-4567', '+94771234567'],
    ['(077) 123 4567', '+94771234567'],
    ['771234567', '+94771234567'],
    ['94771234567', '+94771234567'],
    ['+94771234567', '+94771234567'],
    ['+94 77 123 4567', '+94771234567'],
    ['0094771234567', '+94771234567'],
    ['  0711234567  ', '+94711234567'],
    // Sri Lankan landline: valid, just not SMS-capable
    ['0112345678', '+94112345678'],
    // Other countries need their +code
    ['+447911123456', '+447911123456'],
    ['+1 415 555 2671', '+14155552671'],
  ])('%s → %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each([
    [''],
    ['   '],
    ['abc'],
    ['077123456'], // too short
    ['07712345678'], // too long
    ['+940771234567'], // trunk 0 after the country code
    ['077 123 4567 ext 2'],
    ['++94771234567'],
    ['+1234'], // too short for E.164
    ['+1234567890123456'], // too long for E.164
  ])('rejects %p', (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe('isSmsCapable', () => {
  it('accepts Sri Lankan mobiles (070–078)', () => {
    expect(isSmsCapable('+94701234567')).toBe(true);
    expect(isSmsCapable('+94781234567')).toBe(true);
  });

  it('rejects Sri Lankan landlines', () => {
    expect(isSmsCapable('+94112345678')).toBe(false);
    expect(isSmsCapable('+94812345678')).toBe(false);
  });

  it('accepts other E.164 numbers', () => {
    expect(isSmsCapable('+447911123456')).toBe(true);
  });
});

describe('formatPhone', () => {
  it('groups Sri Lankan numbers', () => {
    expect(formatPhone('+94771234567')).toBe('+94 77 123 4567');
  });

  it('leaves other numbers as they are', () => {
    expect(formatPhone('+447911123456')).toBe('+447911123456');
  });

  it('round-trips through normalizePhone', () => {
    expect(normalizePhone(formatPhone('+94771234567'))).toBe('+94771234567');
  });
});
