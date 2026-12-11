const SidebarCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <section className='flex flex-col gap-5 rounded-2xl border border-brand-line bg-white p-5 md:p-6'>
      <h2 className='relative pb-3 text-lg font-bold leading-tight text-brand-navy after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-10 after:rounded-full after:bg-brand-teal'>
        {title}
      </h2>
      {children}
    </section>
  );
};

export default SidebarCard;
