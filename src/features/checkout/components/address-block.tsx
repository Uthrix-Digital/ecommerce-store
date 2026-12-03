import { OrderShippingAddress } from '@/features/checkout/types';
import { formatPhone, phoneHref } from '@/lib/phone';

// A shipping address, with the phone number when there is one (orders keep
// the phone they were placed with; the place-order step passes the
// account's)
const AddressBlock = ({ address }: { address: OrderShippingAddress }) => (
  <address className='flex flex-col gap-1 not-italic leading-[1.5] text-brand-ink2'>
    <span className='font-semibold text-brand-ink'>{address.fullName}</span>
    <span>{address.streetAddress}</span>
    <span>
      {address.city} {address.postalCode}, {address.country}
    </span>
    {address.phone && (
      <a href={phoneHref(address.phone)} className='hover:underline'>
        {formatPhone(address.phone)}
      </a>
    )}
  </address>
);

export default AddressBlock;
