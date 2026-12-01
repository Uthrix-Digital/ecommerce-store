import { Search as SearchIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const Search = ({ className }: { className?: string }) => {
  return (
    <form action='/search' method='GET' className={cn('w-full', className)}>
      <div className='relative flex h-[50px] w-full items-center rounded-[26px] border-2 border-brand-line bg-white'>
        <input
          name='q'
          type='text'
          placeholder='Search'
          aria-label='Search products'
          className='h-full w-full rounded-[26px] bg-transparent pl-5 pr-14 text-base font-semibold text-brand-ink placeholder:text-brand-gray focus:outline-none'
        />
        {/* Sits inside the field, vertically centred */}
        <button
          type='submit'
          aria-label='Search'
          className='absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-blue text-white transition-opacity hover:opacity-90'
        >
          <SearchIcon className='size-4' strokeWidth={2.5} />
        </button>
      </div>
    </form>
  );
};

export default Search;
