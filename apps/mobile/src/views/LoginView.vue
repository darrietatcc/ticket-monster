<template>
  <v-container class="fill-height" max-width="480">
    <v-responsive class="mx-auto" max-width="420">
      <p class="text-caption text-medium-emphasis mb-1">BIENVENIDO DE VUELTA</p>
      <h1 class="text-h4 app-title font-weight-bold mb-6">Ingresa a tu cuenta</h1>

      <v-form @submit.prevent="handleSubmit">
        <v-text-field
          v-model="email"
          label="Correo electrónico"
          type="email"
          variant="outlined"
          required
        />
        <v-text-field
          v-model="password"
          label="Contraseña"
          type="password"
          variant="outlined"
          required
        />

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4" density="compact">
          {{ error }}
        </v-alert>

        <v-btn type="submit" color="primary" block size="large" :loading="loading">
          Ingresar
        </v-btn>
      </v-form>

      <p class="text-body-2 text-center mt-4">
        ¿No tienes cuenta?
        <router-link to="/registro">Regístrate aquí</router-link>
      </p>
    </v-responsive>
  </v-container>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../store/auth';

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

async function handleSubmit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.login(email.value, password.value);
    router.push(route.query.redirect || '/eventos');
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>
