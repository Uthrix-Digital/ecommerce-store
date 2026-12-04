import { Banknote, Headset, ShoppingBag, WalletCards } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { formatCurrency } from '@/lib/utils';

const IconBoxes = () => {
  return (
    <div>
      <Card>
        <CardContent className='grid md:grid-cols-4 gap-4 p-4'>
          <div className='space-y-2'>
            <ShoppingBag />
            <div className='text-sm font-bold'>Free Shipping</div>
            <div className='text-sm text-muted-foreground'>
              Free shipping on orders above{' '}
              {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}
            </div>
          </div>
          <div className='space-y-2'>
            <Banknote />
            <div className='text-sm font-bold'>Money Back Guarantee</div>
            <div className='text-sm text-muted-foreground'>
              Within 30 days of purchase
            </div>
          </div>
          <div className='space-y-2'>
            <WalletCards />
            <div className='text-sm font-bold'>Cash or Bank Transfer</div>
            <div className='text-sm text-muted-foreground'>
              Pay on delivery or by bank transfer
            </div>
          </div>
          <div className='space-y-2'>
            <Headset />
            <div className='text-sm font-bold'>24/7 Support</div>
            <div className='text-sm text-muted-foreground'>
              Get support at any time
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IconBoxes;
