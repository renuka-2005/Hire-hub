import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const fallbackProdUrl =
  typeof window !== 'undefined' && window.location.hostname === 'hire-hub-ynek.onrender.com'
    ? 'https://hire-hub1.onrender.com/api'
    : '/api';

const baseURL = rawApiUrl
  ? `${rawApiUrl.replace(/\/+$/, '')}/api`
  : fallbackProdUrl;

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('cc_token');
      localStorage.removeItem('cc_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
