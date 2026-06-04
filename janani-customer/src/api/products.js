import API from './config';

export const getProducts = (params) =>
  API.get('/products', { params });

export const getProductsByCategory = () =>
  API.get('/products/by-category');

export const getNewArrivals = () =>
  API.get('/products/new-arrivals');

export const getProduct = (id) =>
  API.get(`/products/${id}`);
