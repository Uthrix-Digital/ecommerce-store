import { z } from 'zod';
import {
  insertFeaturedBannerSchema,
  insertGalleryPhotoSchema,
  insertHeroSlideSchema,
  insertSideBannerSchema,
} from '@/features/banners/schemas';

export type HeroSlideInput = z.input<typeof insertHeroSlideSchema>;

export type HeroSlide = z.infer<typeof insertHeroSlideSchema> & {
  id: string;
  createdAt: Date;
};

export type GalleryPhotoInput = z.input<typeof insertGalleryPhotoSchema>;

export type FeaturedBannerInput = z.input<typeof insertFeaturedBannerSchema>;
export type FeaturedBannerLayout = FeaturedBannerInput['layout'];

// What the home page needs to draw a featured banner
export type FeaturedBannerView = {
  id: string;
  title: string;
  description: string | null;
  image: string;
  layout: FeaturedBannerLayout;
  buttonLabel: string | null;
  link: string | null;
};

export type GalleryPhotoView = {
  id: string;
  image: string;
  alt: string;
  link: string | null;
};

export type SideBannerInput = z.input<typeof insertSideBannerSchema>;
export type SideBannerSide = SideBannerInput['side'];

// What the home page needs to draw a side card
export type SideBannerView = {
  id: string;
  image: string;
  alt: string;
  link: string | null;
};
