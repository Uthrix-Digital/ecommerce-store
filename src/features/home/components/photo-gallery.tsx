import Image from 'next/image';
import Link from 'next/link';
import SectionHeading from '@/features/home/components/section-heading';
import { GalleryPhotoView } from '@/features/banners/types';

type Photo = GalleryPhotoView & { objectPosition?: string };

// Shown until an admin makes a photo live (/admin/banners/photoshoots)
const DEFAULT_PHOTOS: Photo[] = [
  {
    id: 'photo-1',
    image: '/images/home/photo-1.jpg',
    alt: 'Baby crawling to a toy car',
    link: null,
  },
  {
    id: 'photo-2',
    image: '/images/home/photo-2.jpg',
    alt: 'Girl building with blocks',
    link: null,
  },
  {
    id: 'photo-3',
    image: '/images/home/photo-3.jpg',
    alt: 'Baby with stacking rings',
    link: null,
  },
  {
    id: 'photo-4',
    image: '/images/home/photo-4.jpg',
    alt: 'Two toddlers playing music',
    link: null,
    objectPosition: '79% center',
  },
];

const PhotoGallery = ({ photos }: { photos: GalleryPhotoView[] }) => {
  const shown: Photo[] = photos.length > 0 ? photos : DEFAULT_PHOTOS;

  return (
    <section className='flex flex-col gap-[60px] py-[50px]'>
      <SectionHeading title='Recent photoshoots' subtitle='Check gallery' />
      <div className='grid grid-cols-2 md:grid-cols-4'>
        {shown.map((photo) => {
          const image = (
            <Image
              src={photo.image}
              alt={photo.alt}
              fill
              sizes='(min-width: 768px) 25vw, 50vw'
              className='object-cover transition-transform duration-500 hover:scale-105'
              style={{ objectPosition: photo.objectPosition ?? 'center' }}
            />
          );

          return photo.link ? (
            <Link
              key={photo.id}
              href={photo.link}
              className='relative block aspect-square overflow-hidden'
            >
              {image}
            </Link>
          ) : (
            <div
              key={photo.id}
              className='relative aspect-square overflow-hidden'
            >
              {image}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PhotoGallery;
