// The short order reference customers and admins use, e.g. #3F9A1C: the last
// 6 characters of the order's UUID. It is shown on every order page, put in
// the WhatsApp slip message, and the admin orders search finds it (with or
// without the #, any case). Not unique on its own, so the search can return
// more than one order; the amount and phone tell them apart.
const REF_LENGTH = 6;

export function orderRef(id: string) {
  return id.replace(/-/g, '').slice(-REF_LENGTH).toUpperCase();
}

export function formatOrderRef(id: string) {
  return `#${orderRef(id)}`;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// What an admin typed in the orders search, read as an order: a full order id,
// or a short reference ("#3F9A1C", "3f9a1c", "..3f9a1c", "order 3F9A1C").
// Null when it can't be one.
export function parseOrderSearch(
  text: string
): { id: string } | { ref: string } | null {
  const value = text
    .trim()
    .toLowerCase()
    .replace(/^order\s*/, '')
    .replace(/^(#|\.\.)/, '')
    .trim();

  if (UUID.test(value)) return { id: value };
  if (new RegExp(`^[0-9a-f]{${REF_LENGTH}}$`).test(value))
    return { ref: value };
  return null;
}
