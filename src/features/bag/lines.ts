import { BagLine } from '@/features/bag/types';

// A bag line is one product in one size and colour. Lines saved before
// products had options carry neither, which reads the same as "none".
const norm = (value?: string | null) => (value ?? '').trim().toLowerCase();

export function sameLine(a: BagLine, b: BagLine) {
  return (
    a.productId === b.productId &&
    norm(a.size) === norm(b.size) &&
    norm(a.color) === norm(b.color)
  );
}

// A stable React key / id for a line
export function lineKey(line: BagLine) {
  return [line.productId, norm(line.size), norm(line.color)].join('|');
}

// Just the fields that identify a line (what the remove actions take)
export function toLine(line: BagLine): BagLine {
  return {
    productId: line.productId,
    size: line.size ?? null,
    color: line.color ?? null,
  };
}
