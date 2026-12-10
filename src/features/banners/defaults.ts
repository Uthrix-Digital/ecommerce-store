import {
  FeaturedBannerInput,
  GalleryPhotoInput,
  HeroSlideInput,
} from '@/features/banners/types';

export const heroSlideDefaultValues: HeroSlideInput = {
  title: '',
  image: '',
  mobileImage: null,
  link: '',
  position: 0,
  isActive: true,
};

export const galleryPhotoDefaultValues: GalleryPhotoInput = {
  image: '',
  alt: '',
  link: '',
  position: 0,
  isActive: true,
};

export const featuredBannerDefaultValues: FeaturedBannerInput = {
  title: '',
  description: '',
  image: '',
  layout: 'TEXT_RIGHT',
  buttonLabel: 'Shop now',
  link: '/search',
  position: 0,
  isActive: true,
};
