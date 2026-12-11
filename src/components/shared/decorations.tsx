import { cn } from '@/lib/utils';

// Small hand-drawn style decorations for the coloured banners: a dashed
// swirl and twinkling stars. Purely decorative, hidden from screen readers.

export const DashedSwirl = ({ className }: { className?: string }) => (
  <svg
    viewBox='0 0 220 260'
    fill='none'
    aria-hidden='true'
    className={cn('pointer-events-none absolute', className)}
  >
    <path
      d='M10 250C40 200 20 150 60 120s90-10 100-60S120-10 80 20 70 110 130 110s80-50 80-100'
      stroke='currentColor'
      strokeWidth='2'
      strokeDasharray='6 7'
      strokeLinecap='round'
    />
  </svg>
);

export const Sparkle = ({ className }: { className?: string }) => (
  <svg
    viewBox='0 0 24 24'
    aria-hidden='true'
    className={cn('pointer-events-none absolute fill-current', className)}
  >
    <path d='M12 0c.6 5.6 2.9 9.3 12 12-9.1 2.7-11.4 6.4-12 12-.6-5.6-2.9-9.3-12-12C9.1 9.3 11.4 5.6 12 0z' />
  </svg>
);

export const Ring = ({ className }: { className?: string }) => (
  <span
    aria-hidden='true'
    className={cn(
      'pointer-events-none absolute rounded-full border-[3px] border-current',
      className
    )}
  />
);
