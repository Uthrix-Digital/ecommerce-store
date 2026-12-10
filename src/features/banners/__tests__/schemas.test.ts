import {
  insertFeaturedBannerSchema,
  insertGalleryPhotoSchema,
} from '@/features/banners/schemas';

describe('insertGalleryPhotoSchema', () => {
  const valid = {
    image: '/api/files/banners/a.jpg',
    alt: 'Girl building with blocks',
    link: '',
    position: '2',
    isActive: true,
  };

  it('accepts a photo and turns an empty link into null', () => {
    const photo = insertGalleryPhotoSchema.parse(valid);
    expect(photo.link).toBeNull();
    expect(photo.position).toBe(2);
  });

  it('needs an image and a description', () => {
    expect(
      insertGalleryPhotoSchema.safeParse({ ...valid, image: '' }).success
    ).toBe(false);
    expect(
      insertGalleryPhotoSchema.safeParse({ ...valid, alt: '  ' }).success
    ).toBe(false);
  });

  it('rejects links that are not store paths or http(s) URLs', () => {
    for (const link of ['//evil.com', 'javascript:alert(1)', 'search']) {
      expect(
        insertGalleryPhotoSchema.safeParse({ ...valid, link }).success
      ).toBe(false);
    }
  });
});

describe('insertFeaturedBannerSchema', () => {
  const valid = {
    title: 'Eco - Friendly Toys',
    description: '  ',
    image: '/api/files/banners/b.jpg',
    layout: 'TEXT_RIGHT' as const,
    buttonLabel: '',
    link: '/search',
    position: 0,
    isActive: true,
  };

  it('stores empty optional text as null', () => {
    const banner = insertFeaturedBannerSchema.parse(valid);
    expect(banner.description).toBeNull();
    expect(banner.buttonLabel).toBeNull();
    expect(banner.link).toBe('/search');
  });

  it('only allows the known layouts', () => {
    expect(
      insertFeaturedBannerSchema.safeParse({ ...valid, layout: 'CLOUD' })
        .success
    ).toBe(true);
    expect(
      insertFeaturedBannerSchema.safeParse({ ...valid, layout: 'LEFT' }).success
    ).toBe(false);
  });
});
