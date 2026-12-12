import {
  FeaturedBannerInput,
  GalleryPhotoInput,
  HeroSlideInput,
  SideBannerInput,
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

export const sideBannerDefaultValues: SideBannerInput = {
  side: 'LEFT',
  image: '',
  alt: '',
  link: '',
  position: 0,
  isActive: true,
};
