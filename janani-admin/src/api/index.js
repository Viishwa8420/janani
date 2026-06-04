import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default API;

// ─── Auth ──────────────────────────────────────
export const adminLogin = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// ─── Dashboard ─────────────────────────────────
export const getTodaySummary = () => API.get('/bills/today');

// ─── Products ──────────────────────────────────
export const getAdminProducts = (params) => API.get('/products/admin/all', { params });
export const getDeletedProducts = () => API.get('/products/admin/deleted');
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const softDeleteProduct = (id) => API.patch(`/products/${id}/soft-delete`);
export const restoreProduct = (id) => API.patch(`/products/${id}/restore`);
export const updateStock = (id, stock) => API.patch(`/products/${id}/stock`, { stock });
export const toggleNewArrival = (id) => API.patch(`/products/${id}/toggle-new-arrival`);

// ─── Customers ─────────────────────────────────
export const getCustomers = () => API.get('/auth/customers');
export const createCustomer = (data) => API.post('/auth/create-customer', data);
export const getCustomerBills = (id) => API.get(`/bills/customer/${id}`);
export const adminResetPassword = (id) => API.put(`/auth/reset/${id}`);

// ─── Bills ─────────────────────────────────────
export const getBills = (params) => API.get('/bills', { params });
export const getBill = (id) => API.get(`/bills/${id}`);
export const createBill = (data) => API.post('/bills', data);
export const updatePaymentStatus = (id, data) => API.patch(`/bills/${id}/payment`, data);
export const getDeletedBills = () => API.get('/bills/deleted');
export const softDeleteBill = (id) => API.patch(`/bills/${id}/soft-delete`);
export const restoreBill = (id) => API.patch(`/bills/${id}/restore`);

// ─── Wholesellers ──────────────────────────────
export const getWholesellers = (params) => API.get('/wholesellers', { params });
export const getWholeseller = (id) => API.get(`/wholesellers/${id}`);
export const createWholeseller = (data) => API.post('/wholesellers', data);
export const updateWholeseller = (id, data) => API.put(`/wholesellers/${id}`, data);
export const addMaalAaya = (id, data) => API.post(`/wholesellers/${id}/maal-aaya`, data);
export const addPaymentKiya = (id, data) => API.post(`/wholesellers/${id}/payment-kiya`, data);
export const getPendingDues = () => API.get('/wholesellers/pending-dues');
