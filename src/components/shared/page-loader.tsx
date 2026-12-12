import Image from 'next/image';
import loader from '@/assets/loader.gif';

// Full-height spinner for the signed-in areas (admin, account, checkout,
// auth) while a page loads. The storefront has no such boundary on
// purpose: without one its pages arrive as one HTML document in reading
// order, which search engines and AI crawlers that don't run JavaScript
// need (a loading boundary sends the spinner first and the content last).
const PageLoader = () => {
  return (
    <div className='flex-center min-h-[60vh] w-full'>
      <Image src={loader} height={150} width={150} alt='Loading...' />
    </div>
  );
};

export default PageLoader;
