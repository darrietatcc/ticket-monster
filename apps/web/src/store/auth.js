import { defineStore } from 'pinia';
import { api } from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isControl: (state) => state.user?.rol === 'control' || state.user?.rol === 'admin',
    isAdmin: (state) => state.user?.rol === 'admin',
  },

  actions: {
    setSession({ user, token }) {
      this.user = user;
      this.token = token;
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);
    },

    async login(email, password) {
      const res = await api.auth.login({ email, password });
      this.setSession(res.data);
      return res.data;
    },

    async register(nombre, email, password) {
      const res = await api.auth.register({ nombre, email, password });
      this.setSession(res.data);
      return res.data;
    },

    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    },
  },
});
