import axios from 'axios';

/**
 * Crea un cliente API único, reutilizable tanto en /apps/web como en /apps/mobile.
 * @param {Object} opts
 * @param {string} opts.baseURL
 * @param {() => string|null} opts.getToken - función que devuelve el JWT actual
 * @param {() => void} [opts.onUnauthorized] - callback cuando el backend responde 401
 */
export function createApiClient({ baseURL, getToken, onUnauthorized }) {
  const http = axios.create({ baseURL, timeout: 15000 });

  http.interceptors.request.use((config) => {
    const token = getToken?.();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  http.interceptors.response.use(
    (res) => res.data, // el backend siempre responde { success, message, data }
    (err) => {
      if (err.response?.status === 401 && onUnauthorized) onUnauthorized();
      const message = err.response?.data?.message || 'Error de red o del servidor';
      return Promise.reject(new Error(message));
    }
  );

  return {
    auth: {
      register: (payload) => http.post('/api/auth/register', payload),
      login: (payload) => http.post('/api/auth/login', payload),
      me: () => http.get('/api/auth/me'),
    },
    events: {
      list: () => http.get('/api/events'),
      get: (id) => http.get(`/api/events/${id}`),
      create: (payload) => http.post('/api/events', payload),
      update: (id, payload) => http.patch(`/api/events/${id}`, payload),
    },
    orders: {
      create: (payload) => http.post('/api/orders', payload),
      get: (id) => http.get(`/api/orders/${id}`),
    },
    tickets: {
      mine: () => http.get('/api/tickets/mine'),
      get: (id) => http.get(`/api/tickets/${id}`),
      qr: (id) => http.get(`/api/tickets/${id}/qr`),
    },
    scan: {
      scan: (qrPayload) => http.post('/api/scan', { qrPayload }),
    },
    users: {
      list: () => http.get('/api/users'),
      updateRole: (id, payload) => http.patch(`/api/users/${id}/role`, payload),
    },
  };
}
