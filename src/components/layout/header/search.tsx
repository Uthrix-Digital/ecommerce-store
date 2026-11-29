import Image from 'next/image';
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
        <button
          type='submit'
          aria-label='Search'
          className='absolute -right-0.5 -top-0.5 size-[46px] rounded-full transition-opacity hover:opacity-90'
        >
          <Image
            src='/images/icons/search-button.svg'
            alt=''
            width={46}
            height={46}
          />
        </button>
      </div>
    </form>
  );
};

export default Search;
