<template>
  <v-container class="fill-height" max-width="480">
    <v-responsive class="mx-auto" max-width="440">
      <p class="section-label mb-1">Empecemos</p>
      <h1 class="text-h4 font-weight-bold mb-6">Crea tu cuenta</h1>

      <v-card class="pa-6">
        <v-form @submit.prevent="handleSubmit">
          <v-text-field v-model="nombre" label="Nombre completo" required />
          <v-text-field v-model="email" label="Correo electrónico" type="email" required />
          <v-text-field
            v-model="password"
            label="Contraseña"
            type="password"
            hint="Mínimo 6 caracteres"
            required
          />

          <v-alert v-if="error" type="error" variant="tonal" class="mb-4" density="compact">
            {{ error }}
          </v-alert>

          <v-btn type="submit" block size="large" :loading="loading">
            Crear cuenta
          </v-btn>
        </v-form>
      </v-card>

      <p class="text-body-2 text-center mt-4">
        ¿Ya tienes cuenta?
        <router-link to="/login">Ingresa aquí</router-link>
      </p>
    </v-responsive>
  </v-container>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';

const nombre = ref('');
const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

const auth = useAuthStore();
const router = useRouter();

async function handleSubmit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.register(nombre.value, email.value, password.value);
    router.push('/eventos');
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>
