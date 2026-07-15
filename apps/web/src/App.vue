<template>
  <v-app>
    <v-app-bar color="surface" flat class="app-bar">
      <v-app-bar-title class="app-title font-weight-bold">
        <router-link to="/eventos" class="text-decoration-none" style="color:var(--ink);">🎫 Tickets</router-link>
      </v-app-bar-title>

      <v-spacer />

      <template v-if="auth.isAuthenticated">
        <v-btn v-if="auth.isAdmin" variant="text" class="nav-btn" to="/admin/eventos">Admin</v-btn>
        <v-btn variant="text" class="nav-btn" to="/perfil">Mi perfil</v-btn>
        <v-btn variant="text" class="nav-btn" @click="handleLogout">Salir</v-btn>
      </template>
      <template v-else>
        <v-btn variant="outlined" class="app-btn mr-2" to="/login">Ingresar</v-btn>
        <v-btn variant="flat" to="/registro">Crear cuenta</v-btn>
      </template>
    </v-app-bar>

    <v-main style="background:#F5F6FA;">
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from './store/auth';

const auth = useAuthStore();
const router = useRouter();

function handleLogout() {
  auth.logout();
  router.push('/login');
}
</script>

<style scoped>
.app-bar {
  border-bottom: 1px solid var(--line);
}
</style>
