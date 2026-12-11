'use client';

import { useState } from 'react';
import { siteConfig } from '@/config/site';

const inputClass =
  'w-full rounded-[10px] border-2 border-brand-line bg-white px-3.5 text-base text-brand-ink placeholder:text-brand-gray focus:border-brand-teal focus:outline-none';

// No contact backend yet: "Send" opens the visitor's email app with the
// message pre-filled and addressed to the store's support email.
const ContactForm = () => {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const comment = String(data.get('comment') ?? '').trim();

    const body = [
      comment,
      '',
      '---',
      `Name: ${name}`,
      phone && `Phone: ${phone}`,
      `Email: ${email}`,
    ]
      .filter((line) => line !== '')
      .join('\n');

    const href = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
      `Message from ${name}`
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = href;
    setSent(true);
  };

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-6'>
      <input
        name='name'
        required
        minLength={2}
        placeholder='Your name'
        aria-label='Your name'
        autoComplete='name'
        className={`${inputClass} h-[50px]`}
      />
      <input
        name='phone'
        type='tel'
        placeholder='Phone number'
        aria-label='Phone number (optional)'
        autoComplete='tel'
        className={`${inputClass} h-[50px]`}
      />
      <input
        name='email'
        type='email'
        required
        placeholder='Email address'
        aria-label='Email address'
        autoComplete='email'
        className={`${inputClass} h-[50px]`}
      />
      <textarea
        name='comment'
        required
        minLength={5}
        rows={4}
        placeholder='Write your comment here...'
        aria-label='Your message'
        className={`${inputClass} resize-y py-3`}
      />
      <div className='flex flex-wrap items-center gap-4 pt-4'>
        <button
          type='submit'
          className='h-[50px] w-[100px] rounded-[10px] bg-brand-teal text-lg text-white transition-opacity hover:opacity-90'
        >
          Send
        </button>
        {sent && (
          <p role='status' className='text-sm text-brand-ink2'>
            Your email app should open with your message. If it doesn&apos;t,
            write to{' '}
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className='font-semibold text-brand-teal'
            >
              {siteConfig.contact.email}
            </a>
            .
          </p>
        )}
      </div>
    </form>
  );
};

export default ContactForm;
