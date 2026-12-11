import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatChange } from '@/features/dashboard/metrics';

// A compact headline number with its change against the previous period. `goodWhen`
// says which direction is good news (cancellations: down), so the colour
// matches the meaning; the arrow and sign carry it too, not colour alone.
const KpiCard = ({
  title,
  value,
  hint,
  change,
  goodWhen = 'up',
  icon,
}: {
  title: string;
  value: string;
  hint?: string;
  change?: number | null;
  goodWhen?: 'up' | 'down';
  icon?: React.ReactNode;
}) => {
  const text = change === undefined ? null : formatChange(change);
  const direction =
    change === undefined || change === null || Math.round(change * 100) === 0
      ? 'flat'
      : change > 0
        ? 'up'
        : 'down';
  const Arrow =
    direction === 'up'
      ? ArrowUpRightIcon
      : direction === 'down'
        ? ArrowDownRightIcon
        : MinusIcon;

  return (
    // Tighter than the Card default (24px padding and gap): these sit in a
    // dense grid beside the charts.
    <Card
      className='gap-1'
      style={{ '--card-spacing': '0.875rem' } as React.CSSProperties}
    >
      <CardHeader className='flex flex-row items-center justify-between space-y-0'>
        <CardTitle className='text-xs font-medium text-muted-foreground'>
          {title}
        </CardTitle>
        {icon && (
          <span className='text-muted-foreground' aria-hidden='true'>
            {icon}
          </span>
        )}
      </CardHeader>
      <CardContent className='space-y-0.5'>
        <div className='truncate text-xl font-bold tabular-nums'>{value}</div>
        <div className='flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground'>
          {/* No previous figure to compare with: show nothing rather than a
              misleading +100% */}
          {text !== null && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 font-medium',
                direction === 'flat'
                  ? 'text-muted-foreground'
                  : direction === goodWhen
                    ? 'text-green-700'
                    : 'text-red-700'
              )}
            >
              <Arrow className='size-3' aria-hidden='true' />
              {text}
              <span className='sr-only'> vs previous period</span>
            </span>
          )}
          {hint && <span>{hint}</span>}
        </div>
      </CardContent>
    </Card>
  );
};

export default KpiCard;
