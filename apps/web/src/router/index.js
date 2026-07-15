import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../store/auth';

const routes = [
  { path: '/', redirect: '/eventos' },
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
  { path: '/registro', name: 'registro', component: () => import('../views/RegisterView.vue') },
  { path: '/eventos', name: 'eventos', component: () => import('../views/EventsView.vue') },
  {
    path: '/eventos/:id',
    name: 'evento-detalle',
    component: () => import('../views/EventDetailView.vue'),
    props: true,
  },
  {
    path: '/perfil',
    name: 'perfil',
    component: () => import('../views/ProfileView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/eventos',
    name: 'admin-eventos',
    component: () => import('../views/AdminEventsView.vue'),
    meta: { requiresAuth: true, rolesPermitidos: ['admin'] },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  if (to.meta.rolesPermitidos && !to.meta.rolesPermitidos.includes(auth.user?.rol)) {
    return { name: 'eventos' };
  }

  return true;
});

export default router;
