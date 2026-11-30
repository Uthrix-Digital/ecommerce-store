// Default values for react-hook-form forms

// Prefills the seeded admin in local development only; never in a deployed
// build, where it would advertise the admin's credentials.
const isDev = process.env.NODE_ENV === 'development';

export const signInDefaultValues = {
  email: isDev ? 'admin@example.com' : '',
  password: isDev ? '12345678' : '',
};

export const signUpDefaultValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export const shippingAddressDefaultValues = {
  fullName: '',
  streetAddress: '',
  city: '',
  postalCode: '',
  country: '',
};

export const productDefaultValues = {
  name: '',
  slug: '',
  category: '',
  images: [],
  brand: '',
  description: '',
  price: '0',
  stock: 0,
  rating: '0',
  numReviews: '0',
  isFeatured: false,
  banner: null,
};

export const reviewFormDefaultValues = {
  title: '',
  comment: '',
  rating: 0,
};
