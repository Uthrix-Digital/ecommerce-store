import { businessConfig } from '@/config/business';

// The reporting period the admin dashboard shows, read from the URL
// (?range=30d, or ?range=custom&from=2026-01-01&to=2026-03-31).
//
// Dates are calendar dates in the business time zone, as 'YYYY-MM-DD'
// strings. A period covers [startDate, endDate): endDate is exclusive. `from`
// and `to` are the same bounds as UTC instants, for database queries.

export const RANGE_PRESETS = [
  '7d',
  '30d',
  '90d',
  'mtd',
  'last-month',
  'ytd',
  '12m',
] as const;
export type RangePreset = (typeof RANGE_PRESETS)[number];
export type RangeKey = RangePreset | 'custom';

export const DEFAULT_RANGE: RangePreset = '30d';

export const RANGE_LABELS: Record<RangeKey, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
  mtd: 'This month',
  'last-month': 'Last month',
  ytd: 'This year',
  '12m': 'Last 12 months',
  custom: 'Custom range',
};

// Longest custom range, so one URL can't ask for decades of buckets
export const MAX_RANGE_DAYS = 366 * 3;

export type Bucket = 'day' | 'week' | 'month';

export type DateWindow = {
  startDate: string;
  endDate: string;
  from: Date;
  to: Date;
  days: number;
};

export type Period = DateWindow & {
  key: RangeKey;
  label: string;
  bucket: Bucket;
  // The window of the same length just before, for "vs previous" deltas
  previous: DateWindow;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

// --- calendar-date arithmetic (time zone free) -----------------------------

const toUtcMs = (date: string) => Date.parse(`${date}T00:00:00Z`);
const fromUtcMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const ms = toUtcMs(value);
  return Number.isFinite(ms) && fromUtcMs(ms) === value;
}

export function addDays(date: string, days: number) {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS);
}

export function addMonths(date: string, months: number) {
  const d = new Date(toUtcMs(date));
  d.setUTCMonth(d.getUTCMonth() + months);
  return fromUtcMs(d.getTime());
}

export function daysBetween(start: string, end: string) {
  return Math.round((toUtcMs(end) - toUtcMs(start)) / DAY_MS);
}

export const startOfMonth = (date: string) => `${date.slice(0, 7)}-01`;
export const startOfYear = (date: string) => `${date.slice(0, 4)}-01-01`;

// Monday of the date's week (Postgres date_trunc('week') also uses Monday)
export function startOfWeek(date: string) {
  const weekday = new Date(toUtcMs(date)).getUTCDay(); // 0 = Sunday
  return addDays(date, -((weekday + 6) % 7));
}

// --- time zone conversion --------------------------------------------------

// How far the zone's wall clock is ahead of UTC at an instant, in ms
function zoneOffsetMs(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(instant));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  const wallClock = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second')
  );
  return wallClock - Math.floor(instant / 1000) * 1000;
}

// The UTC instant of midnight at the start of `date` in the time zone
export function zonedMidnight(date: string, timeZone: string) {
  const guess = toUtcMs(date);
  const offset = zoneOffsetMs(guess, timeZone);
  let instant = guess - offset;
  // Across a DST change the offset at the answer can differ from the guess's
  const corrected = zoneOffsetMs(instant, timeZone);
  if (corrected !== offset) instant = guess - corrected;
  return new Date(instant);
}

// Today's calendar date in the time zone
export function zonedToday(now: Date, timeZone: string) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

// --- periods ---------------------------------------------------------------

function dateWindow(
  startDate: string,
  endDate: string,
  timeZone: string
): DateWindow {
  return {
    startDate,
    endDate,
    from: zonedMidnight(startDate, timeZone),
    to: zonedMidnight(endDate, timeZone),
    days: daysBetween(startDate, endDate),
  };
}

// Day buckets up to a month, weeks up to ~4 months, months beyond
export function bucketFor(days: number): Bucket {
  if (days <= 31) return 'day';
  if (days <= 120) return 'week';
  return 'month';
}

function presetDates(preset: RangePreset, today: string): [string, string] {
  const tomorrow = addDays(today, 1);
  switch (preset) {
    case '7d':
      return [addDays(tomorrow, -7), tomorrow];
    case '30d':
      return [addDays(tomorrow, -30), tomorrow];
    case '90d':
      return [addDays(tomorrow, -90), tomorrow];
    case 'mtd':
      return [startOfMonth(today), tomorrow];
    case 'last-month':
      return [addMonths(startOfMonth(today), -1), startOfMonth(today)];
    case 'ytd':
      return [startOfYear(today), tomorrow];
    case '12m':
      return [addMonths(startOfMonth(today), -11), tomorrow];
  }
}

export function isRangePreset(value: unknown): value is RangePreset {
  return RANGE_PRESETS.includes(value as RangePreset);
}

export type PeriodParams = { range?: string; from?: string; to?: string };

// Reads the period from search params. Anything invalid falls back to the
// default range rather than erroring: it's a filter, not a form.
export function parsePeriod(
  params: PeriodParams,
  now: Date = new Date(),
  timeZone: string = businessConfig.timeZone
): Period {
  const today = zonedToday(now, timeZone);

  let key: RangeKey = isRangePreset(params.range)
    ? params.range
    : DEFAULT_RANGE;
  let [startDate, endDate] = presetDates(
    isRangePreset(key) ? key : DEFAULT_RANGE,
    today
  );

  if (
    params.range === 'custom' &&
    isValidDate(params.from) &&
    isValidDate(params.to) &&
    params.from <= params.to
  ) {
    const end = addDays(params.to, 1); // the URL's `to` is inclusive
    if (daysBetween(params.from, end) <= MAX_RANGE_DAYS) {
      key = 'custom';
      startDate = params.from;
      endDate = end;
    }
  }

  const current = dateWindow(startDate, endDate, timeZone);
  const previous = dateWindow(
    addDays(startDate, -current.days),
    startDate,
    timeZone
  );

  return {
    ...current,
    key,
    label: RANGE_LABELS[key],
    bucket: bucketFor(current.days),
    previous,
  };
}

// Every bucket start in the period, in order, so a chart shows the days
// (weeks, months) with no sales as zero instead of skipping them
export function bucketStarts(
  { startDate, endDate }: Pick<Period, 'startDate' | 'endDate'>,
  bucket: Bucket
) {
  const starts: string[] = [];
  let cursor =
    bucket === 'day'
      ? startDate
      : bucket === 'week'
        ? startOfWeek(startDate)
        : startOfMonth(startDate);
  while (cursor < endDate) {
    starts.push(cursor);
    cursor =
      bucket === 'month'
        ? addMonths(cursor, 1)
        : addDays(cursor, bucket === 'week' ? 7 : 1);
  }
  return starts;
}

// Short axis label for a bucket start: "3 Dec", "Dec 26"
export function bucketLabel(start: string, bucket: Bucket) {
  const date = new Date(toUtcMs(start));
  return bucket === 'month'
    ? date.toLocaleDateString('en-GB', {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
      })
    : date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      });
}

// Human text for the period, e.g. "1 Nov 2026 – 30 Nov 2026"
export function formatPeriodRange({
  startDate,
  endDate,
}: Pick<Period, 'startDate' | 'endDate'>) {
  const fmt = (date: string) =>
    new Date(toUtcMs(date)).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  return `${fmt(startDate)} – ${fmt(addDays(endDate, -1))}`;
}
