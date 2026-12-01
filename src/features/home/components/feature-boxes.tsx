import Image from 'next/image';
import { FREE_SHIPPING_THRESHOLD } from '@/features/cart/pricing';
import { formatCurrency } from '@/lib/utils';

const FEATURES = [
  {
    icon: '/images/home/feature-care.svg',
    width: 75,
    title: 'Customer care',
    text: '24 hour follow up',
    bg: 'bg-[#f4faff]',
    color: 'text-[#12aee0]',
  },
  {
    icon: '/images/home/feature-shipping.svg',
    width: 88,
    title: 'Free ship',
    text: `Free shipping for ${formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })} and up`,
    bg: 'bg-[#fffaf4]',
    color: 'text-[#e87b16]',
  },
  {
    icon: '/images/home/feature-return.svg',
    width: 75,
    title: 'Return',
    text: 'Within 7 days',
    bg: 'bg-[#f4fff5]',
    color: 'text-[#06c825]',
  },
];

const FeatureBoxes = () => {
  return (
    <section className='wrapper grid grid-cols-1 gap-5 !py-5 md:grid-cols-3'>
      {FEATURES.map((f) => (
        <div
          key={f.title}
          className={`flex h-[188px] flex-col items-center justify-center gap-1 rounded-[20px] px-6 text-center ${f.bg}`}
        >
          <div className='flex flex-col items-center gap-4'>
            <Image src={f.icon} alt='' width={f.width} height={75} />
            <h3 className={`text-xl font-bold leading-[1.2] ${f.color}`}>
              {f.title}
            </h3>
          </div>
          <p className='font-medium leading-[1.2] text-[rgba(16,16,16,0.8)]'>
            {f.text}
          </p>
        </div>
      ))}
    </section>
  );
};

export default FeatureBoxes;
