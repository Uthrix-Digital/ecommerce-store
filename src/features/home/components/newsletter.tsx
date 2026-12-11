'use client';

import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import SectionHeading from '@/features/home/components/section-heading';

// UI only: there is no newsletter backend yet
const Newsletter = () => {
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      description: 'Newsletter sign-up is coming soon. Thanks for your interest!',
    });
    setEmail('');
  };

  return (
    <section className='wrapper flex flex-col items-center gap-6 !py-[50px]'>
      <div className='flex max-w-[724px] flex-col items-center gap-2.5 text-center'>
        <SectionHeading
          title='Newsletter'
          subtitle='Get 15% off your first purchase! Plus, be the first to know about sales, new product launches, and exclusive offers!'
        />
      </div>
      <form
        onSubmit={handleSubmit}
        className='flex w-full max-w-[471px] items-center gap-3'
      >
        <input
          type='email'
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder='Enter your email'
          aria-label='Email address'
          className='h-[50px] min-w-0 flex-1 rounded-[10px] border-2 border-brand-line bg-white px-5 text-base font-semibold text-brand-ink placeholder:text-brand-gray focus:border-brand-teal focus:outline-none'
        />
        <button
          type='submit'
          className='h-[50px] w-[82px] shrink-0 rounded-[15px] bg-brand-teal text-base font-semibold text-[#f8f8f8] transition-opacity hover:opacity-90'
        >
          Join
        </button>
      </form>
    </section>
  );
};

export default Newsletter;
