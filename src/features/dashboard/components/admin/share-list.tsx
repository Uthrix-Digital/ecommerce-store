import { formatPercent } from '@/features/dashboard/metrics';

export type ShareRow = {
  key: string;
  label: string;
  value: string;
  detail?: string;
  share: number;
};

// A ranked list with a thin bar for each row's share: easier to read than a
// pie for a handful of categories, and the numbers are always visible
const ShareList = ({ rows, empty }: { rows: ShareRow[]; empty: string }) =>
  rows.length === 0 ? (
    <p className='py-6 text-center text-sm text-muted-foreground'>{empty}</p>
  ) : (
    <ul className='space-y-3'>
      {rows.map((row) => (
        <li key={row.key} className='space-y-1'>
          <div className='flex items-baseline justify-between gap-3 text-sm'>
            <span className='truncate font-medium'>{row.label}</span>
            <span className='shrink-0 tabular-nums'>
              {row.value}{' '}
              <span className='text-muted-foreground'>
                · {formatPercent(row.share)}
              </span>
            </span>
          </div>
          <div className='h-1.5 rounded-full bg-muted' aria-hidden='true'>
            <div
              className='h-full rounded-full bg-brand-blue'
              style={{ width: `${Math.max(row.share * 100, 1)}%` }}
            />
          </div>
          {row.detail && (
            <p className='text-xs text-muted-foreground'>{row.detail}</p>
          )}
        </li>
      ))}
    </ul>
  );

export default ShareList;
