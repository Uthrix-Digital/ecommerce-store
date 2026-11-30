'use client';

import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Default sorting' },
  { value: 'lowest', label: 'Price: low to high' },
  { value: 'highest', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

const SortSelect = ({ sort }: { sort: string }) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label className='relative flex items-center gap-1'>
      <span className='sr-only'>Sort products</span>
      <select
        value={sort}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set('sort', e.target.value);
          params.set('page', '1');
          router.push(`/search?${params.toString()}`);
        }}
        className='cursor-pointer appearance-none bg-transparent pr-6 text-base font-semibold leading-[1.2] text-[#171717] focus:outline-none'
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Image
        src='/images/icons/chevron-down.svg'
        alt=''
        width={18}
        height={18}
        className='pointer-events-none absolute right-0'
      />
    </label>
  );
};

export default SortSelect;
