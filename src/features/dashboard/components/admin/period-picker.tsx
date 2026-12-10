import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  addDays,
  formatPeriodRange,
  Period,
  RANGE_LABELS,
  RANGE_PRESETS,
} from '@/features/dashboard/period';

// Period filter: preset links plus a custom from/to form. Plain links and a
// GET form, so it works without client JavaScript and the URL is shareable.
const PeriodPicker = ({
  period,
  basePath,
}: {
  period: Period;
  basePath: string;
}) => (
  <div className='space-y-3'>
    <nav aria-label='Reporting period' className='flex flex-wrap gap-2'>
      {RANGE_PRESETS.map((preset) => {
        const active = period.key === preset;
        return (
          <Link
            key={preset}
            href={`${basePath}?range=${preset}`}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition-colors',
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
    <form
      action={basePath}
      method='get'
      className='flex flex-wrap items-end gap-2'
    >
      <input type='hidden' name='range' value='custom' />
      <div className='grid gap-1'>
        <Label htmlFor='period-from' className='text-xs'>
          From
        </Label>
        <Input
          id='period-from'
          type='date'
          name='from'
          defaultValue={period.startDate}
          className='h-9 w-40'
          required
        />
      </div>
      <div className='grid gap-1'>
        <Label htmlFor='period-to' className='text-xs'>
          To
        </Label>
        <Input
          id='period-to'
          type='date'
          name='to'
          defaultValue={addDays(period.endDate, -1)}
          className='h-9 w-40'
          required
        />
      </div>
      <Button
        type='submit'
        size='sm'
        variant={period.key === 'custom' ? 'default' : 'outline'}
      >
        Apply
      </Button>
      <p className='basis-full text-xs text-muted-foreground sm:basis-auto'>
        {period.label}: {formatPeriodRange(period)}
      </p>
    </form>
  </div>
);

export default PeriodPicker;
