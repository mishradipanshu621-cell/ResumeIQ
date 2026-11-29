import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('riq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      localStorage.removeItem('riq_token');
      window.dispatchEvent(new Event('riq:logout'));
    }
    return Promise.reject(err);
  }
);

// Turns any axios error into a message the user can act on.
export const errMsg = (e) => {
  if (e.response?.data?.error) return e.response.data.error;
  if (e.code === 'ERR_NETWORK' || !e.response) return 'Cannot reach the server. Check that the backend is running on port 5000.';
  return 'Something went wrong. Please try again.';
};

export default api;
