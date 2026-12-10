import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  addDays,
  Period,
  RANGE_LABELS,
  RANGE_PRESETS,
} from '@/features/dashboard/period';

// Period filter for a page header: preset chips and a compact custom from/to
// form on one wrapping row. Plain links and a GET form, so it works without
// client JavaScript and the URL is shareable. Show formatPeriodRange(period)
// near the page title so the dates in use are always visible.
const PeriodPicker = ({
  period,
  basePath,
}: {
  period: Period;
  basePath: string;
}) => (
  <div className='flex flex-wrap items-center gap-2 xl:justify-end'>
    <nav aria-label='Reporting period' className='flex flex-wrap gap-1.5'>
      {RANGE_PRESETS.map((preset) => {
        const active = period.key === preset;
        return (
          <Link
            key={preset}
            href={`${basePath}?range=${preset}`}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              active
                ? 'border-brand-blue bg-brand-blue text-white'
                : 'bg-background hover:border-brand-blue'
            )}
          >
            {RANGE_LABELS[preset]}
          </Link>
        );
      })}
    </nav>
    {/* key: remount when the period changes, so the inputs show its dates */}
    <form
      key={`${period.startDate}:${period.endDate}`}
      action={basePath}
      method='get'
      aria-label='Custom range'
      className='flex items-center gap-1.5'
    >
      <input type='hidden' name='range' value='custom' />
      <Label htmlFor='period-from' className='sr-only'>
        From
      </Label>
      <Input
        id='period-from'
        type='date'
        name='from'
        defaultValue={period.startDate}
        className='h-8 w-36 text-xs'
        required
      />
      <span className='text-xs text-muted-foreground' aria-hidden='true'>
        –
      </span>
      <Label htmlFor='period-to' className='sr-only'>
        To
      </Label>
      <Input
        id='period-to'
        type='date'
        name='to'
        defaultValue={addDays(period.endDate, -1)}
        className='h-8 w-36 text-xs'
        required
      />
      <Button
        type='submit'
        size='sm'
        className='h-8'
        variant={period.key === 'custom' ? 'default' : 'outline'}
      >
        Apply
      </Button>
    </form>
  </div>
);

export default PeriodPicker;
