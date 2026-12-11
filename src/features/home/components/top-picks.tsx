'use client';

import { useState } from 'react';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import ProductGrid from '@/features/home/components/product-grid';
import { cn } from '@/lib/utils';

type Tab = { label: string; products: Product[] };

const TopPicks = ({ tabs, bag }: { tabs: Tab[]; bag?: Bag }) => {
  // Open the first tab that has products
  const [active, setActive] = useState(() =>
    Math.max(
      tabs.findIndex((t) => t.products.length > 0),
      0
    )
  );

  return (
    <section className='wrapper flex flex-col gap-8 !pt-[50px] !pb-[100px] md:gap-[32px]'>
      <div className='flex flex-col items-center gap-8 md:gap-12'>
        <h2 className='section-title text-center'>
          Top picks for your little ones
        </h2>
        <div
          role='tablist'
          className='flex items-center justify-center gap-1 md:gap-10'
        >
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              role='tab'
              aria-selected={active === i}
              onClick={() => setActive(i)}
              className={cn(
                'h-10 whitespace-nowrap rounded-[43px] px-3 text-sm font-semibold md:h-12 md:px-5 leading-[1.2] text-brand-ink2 transition-colors md:text-xl',
                active === i ? 'bg-brand-teal-soft' : 'hover:bg-brand-teal-soft/60'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <ProductGrid products={tabs[active]?.products ?? []} bag={bag} />
    </section>
  );
};

export default TopPicks;
