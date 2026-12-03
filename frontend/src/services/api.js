import axios from 'axios';

const ORIGIN = import.meta.env.VITE_API_URL || '';
export const USER_TOKEN_KEY = 'mr_token';
export const ADMIN_TOKEN_KEY = 'mr_admin_token';

const api = axios.create({ baseURL: `${ORIGIN}/api`, timeout: 20000 });

// Admin endpoints use the admin session; everything else uses the customer session.
api.interceptors.request.use((config) => {
  const isAdmin = (config.url || '').startsWith('/admin');
  const token = localStorage.getItem(isAdmin ? ADMIN_TOKEN_KEY : USER_TOKEN_KEY);
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const url = error.config?.url || '';
    const isAuthAttempt = /\/auth\/(login|admin-login|register)/.test(url);
    if (error.response?.status === 401 && !isAuthAttempt) {
      const isAdmin = url.startsWith('/admin');
      localStorage.removeItem(isAdmin ? ADMIN_TOKEN_KEY : USER_TOKEN_KEY);
      window.dispatchEvent(new CustomEvent('mr:unauthorized', { detail: isAdmin ? 'admin' : 'user' }));
    }
    return Promise.reject(error);
  }
);

export const errMsg = (e, fallback = 'Something went wrong. Please try again.') =>
  e?.response?.data?.message || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check that the API is running.' : fallback);

// Uploaded images are served by the API; external URLs are used as-is.
export const imgUrl = (p) => (!p ? '' : /^https?:/.test(p) ? p : `${ORIGIN}${p}`);

export default api;
