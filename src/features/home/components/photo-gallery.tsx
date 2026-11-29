import Image from 'next/image';
import SectionHeading from '@/features/home/components/section-heading';

const PHOTOS = [
  { src: '/images/home/photo-1.jpg', alt: 'Baby crawling to a toy car', position: 'center' },
  { src: '/images/home/photo-2.jpg', alt: 'Girl building with blocks', position: 'center' },
  { src: '/images/home/photo-3.jpg', alt: 'Baby with stacking rings', position: 'center' },
  { src: '/images/home/photo-4.jpg', alt: 'Two toddlers playing music', position: '79% center' },
];

const PhotoGallery = () => {
  return (
    <section className='flex flex-col gap-[60px] py-[50px]'>
      <SectionHeading title='Recent photoshoots' subtitle='Check gallery' />
      <div className='grid grid-cols-2 md:grid-cols-4'>
        {PHOTOS.map((photo) => (
          <div key={photo.src} className='relative aspect-square overflow-hidden'>
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes='(min-width: 768px) 25vw, 50vw'
              className='object-cover transition-transform duration-500 hover:scale-105'
              style={{ objectPosition: photo.position }}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default PhotoGallery;
