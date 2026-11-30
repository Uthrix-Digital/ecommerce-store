import Breadcrumbs from '@/components/shared/breadcrumbs';

export type LegalSection = {
  id: string;
  title: string;
  content: React.ReactNode;
};

// Shared layout for Privacy Policy and Terms & Conditions
const LegalPage = ({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}) => {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title }]} />
      <div className='wrapper flex flex-col gap-10 !pb-24 !pt-10'>
        <div className='flex flex-col gap-3'>
          <h1 className='section-title'>{title}</h1>
          <p className='text-sm text-brand-gray'>Last updated: {updated}</p>
        </div>

        <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[260px_minmax(0,1fr)]'>
          <nav
            aria-label='On this page'
            className='rounded-[10px] border border-brand-line p-5 lg:sticky lg:top-6'
          >
            <p className='mb-4 font-heading text-lg font-bold text-brand-ink'>
              On this page
            </p>
            <ol className='flex flex-col gap-2.5 text-sm'>
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className='flex gap-2 text-brand-ink2 hover:text-brand-blue'
                  >
                    <span className='w-5 shrink-0 text-brand-gray'>
                      {i + 1}.
                    </span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className='flex max-w-[800px] flex-col gap-10 leading-[1.7] text-brand-ink2'>
            <div className='flex flex-col gap-4'>{intro}</div>
            {sections.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                className='flex scroll-mt-6 flex-col gap-3 [&_a]:font-semibold [&_a]:text-brand-blue hover:[&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5'
              >
                <h2 className='text-xl font-bold text-brand-ink'>
                  {i + 1}. {s.title}
                </h2>
                {s.content}
              </section>
            ))}
          </article>
        </div>
      </div>
    </>
  );
};

export default LegalPage;
