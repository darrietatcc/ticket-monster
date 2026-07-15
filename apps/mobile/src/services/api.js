import { createApiClient } from '@ticket-app/api-client';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const api = createApiClient({
  baseURL: BASE_URL,
  getToken: () => localStorage.getItem('token'),
  onUnauthorized: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },
});
