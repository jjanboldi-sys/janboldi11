import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Хүчингүй / дууссан token => 401 => Login руу шилжүүлнэ
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    const isAuthCall = url.startsWith('/auth/login') || url.startsWith('/auth/register');
    if (err.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('token');
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export function errorMessage(err) {
  const m = err?.response?.data?.message;
  if (Array.isArray(m)) return m.join(', ');
  if (m) return m;
  if (err?.code === 'ERR_NETWORK') return 'Серверт холбогдож чадсангүй';
  return err?.message || 'Алдаа гарлаа';
}

export default api;
