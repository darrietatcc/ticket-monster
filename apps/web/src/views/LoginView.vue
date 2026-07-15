<template>
  <v-container class="fill-height" max-width="480">
    <v-responsive class="mx-auto" max-width="440">
      <p class="section-label mb-1">Bienvenido de vuelta</p>
      <h1 class="text-h4 font-weight-bold mb-6">Ingresa a tu cuenta</h1>

      <v-card class="pa-6">
        <v-form @submit.prevent="handleSubmit">
          <v-text-field
            v-model="email"
            label="Correo electrónico"
            type="email"
            required
          />
          <v-text-field
            v-model="password"
            label="Contraseña"
            type="password"
            required
          />

          <v-alert v-if="error" type="error" variant="tonal" class="mb-4" density="compact">
            {{ error }}
          </v-alert>

          <v-btn type="submit" block size="large" :loading="loading">
            Ingresar
          </v-btn>
        </v-form>
      </v-card>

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
