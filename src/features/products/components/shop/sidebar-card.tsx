const SidebarCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <section className='flex flex-col gap-8 rounded-[15px] border border-brand-line px-5 py-[30px] md:gap-10 md:px-2.5'>
      <h2 className='font-heading text-2xl font-normal leading-[1.2] text-[#2c2728]'>
        {title}
      </h2>
      {children}
    </section>
  );
};

export default SidebarCard;
