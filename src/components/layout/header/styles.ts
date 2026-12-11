// Shared by the server header and the client nav links. Keep it out of the
// 'use client' file: a server component importing a value from there gets a
// client reference, not the string.
export const navLinkClass =
  'whitespace-nowrap py-2 text-[15px] font-bold text-brand-navy transition-colors hover:text-brand-teal';

// Round outlined icon button in the header (watchlist, bag, menu, search)
export const headerIconClass =
  'relative inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy transition-colors hover:border-brand-teal hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:size-11';

// Count bubble on a header icon
export const headerBadgeClass =
  'absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white';
