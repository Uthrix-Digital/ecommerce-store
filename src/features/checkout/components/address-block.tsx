import { ShippingAddress } from '@/features/checkout/types';

const AddressBlock = ({ address }: { address: ShippingAddress }) => (
  <address className='flex flex-col gap-1 not-italic leading-[1.5] text-brand-ink2'>
    <span className='font-semibold text-brand-ink'>{address.fullName}</span>
    <span>{address.streetAddress}</span>
    <span>
      {address.city} {address.postalCode}, {address.country}
    </span>
  </address>
);

export default AddressBlock;
