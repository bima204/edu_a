import axios from 'axios';

export const TOKEN_KEY = 'edua_auth_token';
export const USER_KEY = 'edua_auth_user';

export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const path = window.location.pathname;
    if (
      error.response?.status === 401 &&
      (path.startsWith('/admin') || path.startsWith('/siswa')) &&
      path !== '/login' &&
      path !== '/admin/login'
    ) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export function getStoredUser(): {
  id: number;
  nama_lengkap: string;
  email: string;
  peran: 'admin' | 'siswa' | 'tutor';
  jenjang?: string;
} | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default api;
