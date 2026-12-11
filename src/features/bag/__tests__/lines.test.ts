import { describe, expect, it } from '@jest/globals';
import { lineKey, sameLine, toLine } from '@/features/bag/lines';

describe('bag lines', () => {
  it('matches the same product in the same options', () => {
    expect(
      sameLine(
        { productId: 'p', size: 'M', color: 'Pink' },
        { productId: 'p', size: 'm', color: ' pink ' }
      )
    ).toBe(true);
  });

  it('keeps other sizes and colours apart', () => {
    expect(
      sameLine({ productId: 'p', size: 'M' }, { productId: 'p', size: 'L' })
    ).toBe(false);
    expect(
      sameLine({ productId: 'p', color: 'Pink' }, { productId: 'p' })
    ).toBe(false);
  });

  it('treats lines saved before options as having none', () => {
    expect(
      sameLine({ productId: 'p' }, { productId: 'p', size: null, color: '' })
    ).toBe(true);
    expect(lineKey({ productId: 'p' })).toBe('p||');
  });

  it('keeps only the identifying fields', () => {
    expect(toLine({ productId: 'p', size: 'M', name: 'x' } as never)).toEqual({
      productId: 'p',
      size: 'M',
      color: null,
    });
  });
});
