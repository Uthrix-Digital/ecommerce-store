'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

// "Description | Reviews (n)" panel from the product page design
const ProductTabs = ({
  description,
  reviewCount,
  reviews,
}: {
  description: string;
  reviewCount: number;
  reviews: React.ReactNode;
}) => {
  const [tab, setTab] = useState<'description' | 'reviews'>('description');

  const tabs = [
    { id: 'description' as const, label: 'Description' },
    { id: 'reviews' as const, label: `Reviews (${reviewCount})` },
  ];

  return (
    <section
      id='reviews'
      className='flex flex-col gap-8 rounded-[15px] border border-brand-line px-5 py-8 md:px-[72px] md:py-10'
    >
      <div role='tablist' className='flex justify-center gap-10'>
        {tabs.map((t) => (
          <button
            key={t.id}
            role='tab'
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'border-b-[3px] pb-1.5 text-lg font-medium leading-[1.4] transition-colors md:text-xl',
              tab === t.id
                ? 'border-brand-teal text-brand-ink'
                : 'border-transparent text-brand-ink hover:text-brand-teal'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role='tabpanel'>
        {tab === 'description' ? (
          <p className='whitespace-pre-line leading-[1.4] text-brand-ink2'>
            {description}
          </p>
        ) : (
          reviews
        )}
      </div>
    </section>
  );
};

export default ProductTabs;
