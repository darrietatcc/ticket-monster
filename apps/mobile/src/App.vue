<template>
  <v-app>
    <v-main style="background:#F6F5F9;">
      <router-view />
    </v-main>

    <v-bottom-navigation v-if="auth.isAuthenticated" grow color="primary">
      <v-btn value="eventos" to="/eventos">
        <v-icon>mdi-ticket-outline</v-icon>
        Eventos
      </v-btn>

      <v-btn v-if="auth.isControl" value="escanear" to="/escanear">
        <v-icon>mdi-qrcode-scan</v-icon>
        Escanear
      </v-btn>

      <v-btn value="perfil" to="/perfil">
        <v-icon>mdi-account-circle-outline</v-icon>
        Perfil
      </v-btn>

      <v-btn value="salir" @click="handleLogout">
        <v-icon>mdi-logout</v-icon>
        Salir
      </v-btn>
    </v-bottom-navigation>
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
