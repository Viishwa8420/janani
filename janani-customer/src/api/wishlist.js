import API from './config';

export const getWishlist = () =>
  API.get('/wishlist');

export const addToWishlist = (productId) =>
  API.post('/wishlist/add', { productId });

export const removeFromWishlist = (productId) =>
  API.delete(`/wishlist/remove/${productId}`);

export const clearWishlist = () =>
  API.delete('/wishlist/clear');
