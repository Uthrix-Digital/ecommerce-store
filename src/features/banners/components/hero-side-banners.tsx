import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { SideBannerView } from '@/features/banners/types';

const Card = ({ banner }: { banner: SideBannerView }) => {
  const image = (
    <Image
      src={banner.image}
      alt={banner.alt}
      fill
      sizes='280px'
      className='object-cover transition-transform duration-500 group-hover:scale-[1.03]'
    />
  );
  const cardClass =
    'group relative block h-full w-full max-w-[280px] overflow-hidden rounded-[32px] bg-muted shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2';

  if (!banner.link) return <div className={cardClass}>{image}</div>;

  return banner.link.startsWith('/') ? (
    <Link href={banner.link} className={cardClass}>
      {image}
    </Link>
  ) : (
    <a
      href={banner.link}
      target='_blank'
      rel='noopener noreferrer'
      className={cardClass}
    >
      {image}
    </a>
  );
};

// The space between the screen edge and the hero, which sits inside the
// centred page (max-w-7xl = 80rem, minus its 2.5rem side padding). The card
// is centred in it, and only shows on screens wide enough for a usable card.
const gutterClass =
  'absolute bottom-0 top-8 hidden w-[calc(50%-37.5rem)] justify-center px-5 min-[1680px]:flex';

// Wraps the hero and the service tiles. With side cards live, they fill the
// empty space left and right of that block on very wide screens; the centred
// layout itself is unchanged. With none, this renders its children alone.
const HeroSideBanners = ({
  left,
  right,
  children,
}: {
  left: SideBannerView | null;
  right: SideBannerView | null;
  children: React.ReactNode;
}) => {
  if (!left && !right) return <>{children}</>;

  return (
    <div className='relative'>
      {children}
      {left && (
        <aside aria-label='Featured' className={cn(gutterClass, 'left-0')}>
          <Card banner={left} />
        </aside>
      )}
      {right && (
        <aside aria-label='Featured' className={cn(gutterClass, 'right-0')}>
          <Card banner={right} />
        </aside>
      )}
    </div>
  );
};

export default HeroSideBanners;
