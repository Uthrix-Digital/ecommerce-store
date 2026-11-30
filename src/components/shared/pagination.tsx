'use client';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { formUrlQuery } from '@/lib/utils';
import { cn } from '@/lib/utils';

type PaginationProps = {
  page: number | string;
  totalPages: number;
  urlParamName?: string;
  // Section to keep in view after changing page, e.g. 'orders'
  hash?: string;
};

// Page numbers to show: all when few, otherwise first/last + window with gaps
const getPages = (current: number, total: number): (number | '…')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '…')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('…');
  pages.push(total);
  return pages;
};

const Pagination = ({
  page,
  totalPages,
  urlParamName,
  hash,
}: PaginationProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = Number(page);

  const goTo = (pageValue: number) => {
    const newUrl = formUrlQuery({
      params: searchParams.toString(),
      key: urlParamName || 'page',
      value: pageValue.toString(),
    });

    router.push(hash ? `${newUrl}#${hash}` : newUrl);
  };

  return (
    <nav aria-label='Pagination' className='flex items-center gap-[13px]'>
      <button
        type='button'
        aria-label='Previous page'
        disabled={current <= 1}
        onClick={() => goTo(current - 1)}
        className='rounded-full transition-opacity disabled:cursor-not-allowed disabled:opacity-40'
      >
        <Image
          src='/images/icons/page-prev.svg'
          alt=''
          width={38}
          height={38}
        />
      </button>
      {getPages(current, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className='w-4 text-center text-brand-gray'>
            …
          </span>
        ) : (
          <button
            key={p}
            type='button'
            aria-label={`Page ${p}`}
            aria-current={p === current ? 'page' : undefined}
            onClick={() => p !== current && goTo(p)}
            className={cn(
              'flex size-[38px] items-center justify-center rounded-full border text-[15px] font-semibold transition-colors',
              p === current
                ? 'border-brand-blue bg-brand-blue text-[#f8f6f6]'
                : 'border-brand-line bg-white text-[#222424] hover:border-brand-blue hover:text-brand-blue'
            )}
          >
            {p}
          </button>
        )
      )}
      <button
        type='button'
        aria-label='Next page'
        disabled={current >= totalPages}
        onClick={() => goTo(current + 1)}
        className='rounded-full transition-opacity disabled:cursor-not-allowed disabled:opacity-40'
      >
        <Image
          src='/images/icons/page-next.svg'
          alt=''
          width={38}
          height={38}
        />
      </button>
    </nav>
  );
};

export default Pagination;
