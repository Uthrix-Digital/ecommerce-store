import Link from 'next/link';
import { Fragment } from 'react';
import JsonLd from '@/components/shared/json-ld';
import { breadcrumbJsonLd } from '@/lib/structured-data';

export type Crumb = { label: string; href?: string };

// "Home / Products" trail from the design; the last crumb is the current page.
// Also published as a schema.org BreadcrumbList for search results.
const Breadcrumbs = ({ items }: { items: Crumb[] }) => {
  return (
    <nav aria-label='Breadcrumb' className='wrapper !py-2.5'>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <ol className='flex flex-wrap items-center gap-x-1.5 font-heading text-lg leading-[1.4] md:text-[22px]'>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <Fragment key={item.label + i}>
              <li>
                {isLast || !item.href ? (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={isLast ? 'text-[#0f749d]' : 'text-foreground'}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className='text-foreground hover:text-[#0f749d]'
                  >
                    {item.label}
                  </Link>
                )}
              </li>
              {!isLast && (
                <li aria-hidden className='text-foreground'>
                  /
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
