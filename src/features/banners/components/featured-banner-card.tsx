import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import PillButton from '@/features/home/components/pill-button';
import { FeaturedBannerView } from '@/features/banners/types';

const frame =
  'group relative flex h-[260px] items-center overflow-hidden md:h-[338px]';

// One promo banner on the home page. Also used as the live preview in the
// admin form, so keep it free of server-only code.
const FeaturedBannerCard = ({
  banner,
  eager = false,
}: {
  banner: FeaturedBannerView;
  eager?: boolean;
}) => {
  const { title, description, image, layout, buttonLabel, link } = banner;

  if (layout === 'CLOUD') {
    const content = (
      <>
        <Image
          src={image}
          alt=''
          fill
          priority={eager}
          sizes='(min-width: 1024px) 50vw, 100vw'
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />
        <div className='relative flex h-[150px] w-[280px] items-center justify-center md:h-[178px] md:w-[331px]'>
          <Image
            src='/images/home/banner-joy-cloud.svg'
            alt=''
            width={331}
            height={178}
            className='absolute inset-0 size-full'
          />
          <p className='relative w-[216px] text-center font-heading text-[30px] font-bold leading-[1.4] text-brand-teal md:text-4xl'>
            {title}
          </p>
        </div>
      </>
    );

    return link ? (
      <Link href={link} className={cn(frame, 'justify-center')}>
        {content}
      </Link>
    ) : (
      <div className={cn(frame, 'justify-center')}>{content}</div>
    );
  }

  return (
    <div className={frame}>
      <Image
        src={image}
        alt=''
        fill
        priority={eager}
        sizes='(min-width: 1024px) 50vw, 100vw'
        className='object-cover object-[left_70%]'
      />
      <div className='relative ml-auto mr-4 flex w-[55%] flex-col gap-6 md:mr-8 md:w-[331px] md:gap-8'>
        <div className='flex flex-col gap-2'>
          <h3 className='font-heading text-2xl font-bold leading-[1.4] text-brand-teal md:text-[34px]'>
            {title}
          </h3>
          {description && (
            <p className='text-sm font-medium leading-[1.4] text-brand-slate md:text-base'>
              {description}
            </p>
          )}
        </div>
        {link && buttonLabel && (
          <PillButton
            href={link}
            className='h-[43px] w-fit min-w-[138px] px-6 text-base'
          >
            {buttonLabel}
          </PillButton>
        )}
      </div>
    </div>
  );
};

export default FeaturedBannerCard;
