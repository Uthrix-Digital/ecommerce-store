// query-string (via the lib/utils barrel) is ESM-only and unused here
jest.mock('query-string', () => ({}));

import {
  checkoutDetailsSchema,
  orderShippingAddressSchema,
} from '@/features/checkout/schemas';
import {
  accountDetailsSchema,
  phoneCodeSchema,
} from '@/features/users/schemas';

const address = {
  fullName: 'Nimal Perera',
  streetAddress: '12 Galle Road',
  city: 'Colombo',
  postalCode: '00300',
  country: 'Sri Lanka',
};

describe('checkoutDetailsSchema', () => {
  it('requires a phone number and stores it as E.164', () => {
    expect(
      checkoutDetailsSchema.parse({ ...address, phone: '077 123 4567' }).phone
    ).toBe('+94771234567');
    expect(
      checkoutDetailsSchema.safeParse({ ...address, phone: '' }).success
    ).toBe(false);
    expect(
      checkoutDetailsSchema.safeParse({ ...address, phone: '12345' }).success
    ).toBe(false);
  });
});

describe('accountDetailsSchema', () => {
  const base = { name: 'Nimal Perera', email: 'n@example.com' };

  it('allows an empty phone (removes it)', () => {
    expect(accountDetailsSchema.parse({ ...base, phone: '' }).phone).toBeNull();
  });

  it('normalises a phone', () => {
    expect(
      accountDetailsSchema.parse({ ...base, phone: '+94 71 234 5678' }).phone
    ).toBe('+94712345678');
  });
});

describe('orderShippingAddressSchema', () => {
  it('keeps the phone snapshot', () => {
    expect(
      orderShippingAddressSchema.parse({
        ...address,
        phone: '+94771234567',
        phoneVerified: true,
      })
    ).toMatchObject({ phone: '+94771234567', phoneVerified: true });
  });

  it('accepts orders from before phones were collected', () => {
    expect(orderShippingAddressSchema.safeParse(address).success).toBe(true);
  });
});

describe('phoneCodeSchema', () => {
  it('accepts six digits, ignoring spaces', () => {
    expect(phoneCodeSchema.parse({ code: '123 456' }).code).toBe('123456');
  });

  it.each(['12345', '1234567', '12a456', ''])('rejects %p', (code) => {
    expect(phoneCodeSchema.safeParse({ code }).success).toBe(false);
  });
});
