import API from './config';

export const login = (data) =>
  API.post('/auth/login', data);

export const resetPassword = (data) =>
  API.post('/auth/reset-password', data);

export const getMe = () =>
  API.get('/auth/me');