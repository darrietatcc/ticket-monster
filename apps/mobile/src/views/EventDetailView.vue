<template>
  <v-container class="py-8" max-width="720">
    <div v-if="evento">
      <v-img :src="evento.imagen || placeholder" height="240" rounded="lg" cover class="mb-6" />

      <p class="text-caption text-medium-emphasis mb-1">EVENTO</p>
      <h1 class="text-h4 app-title font-weight-bold mb-2">{{ evento.nombre }}</h1>
      <p class="text-body-1 ticket-date mb-4">
        📅 {{ formatFecha(evento.fecha) }} &nbsp;·&nbsp; 📍 {{ evento.lugar }}
      </p>
      <p class="text-body-1 mb-6">{{ evento.descripcion }}</p>

      <v-card class="pa-5" variant="outlined">
        <div class="d-flex justify-space-between align-center mb-4">
          <span class="text-h6">Precio por entrada</span>
          <span class="ticket-amount text-h6 font-weight-bold">
            ${{ evento.precio?.toLocaleString('es-CO') }}
          </span>
        </div>

        <v-text-field
          v-model.number="cantidad"
          type="number"
          min="1"
          :max="evento.cuposDisponibles"
          label="Cantidad de entradas"
          variant="outlined"
        />

        <v-alert v-if="error" type="error" variant="tonal" class="mb-4" density="compact">
          {{ error }}
        </v-alert>

        <v-alert v-if="successMsg" type="success" variant="tonal" class="mb-4" density="compact">
          {{ successMsg }}
        </v-alert>

        <v-btn
          color="primary"
          size="large"
          block
          :disabled="evento.cuposDisponibles < 1"
          :loading="comprando"
          @click="comprar"
        >
          {{ evento.cuposDisponibles < 1 ? 'Agotado' : `Comprar (Total: $${totalFormateado})` }}
        </v-btn>
      </v-card>
    </div>

    <div v-else class="text-center py-12">
      <v-progress-circular indeterminate color="primary" />
    </div>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import { api } from '../services/api';

const props = defineProps({ id: { type: String, required: true } });

const evento = ref(null);
const cantidad = ref(1);
const error = ref('');
const successMsg = ref('');
const comprando = ref(false);
const placeholder = 'https://placehold.co/800x400/4B3F72/FFFFFF?text=Evento';

const auth = useAuthStore();
const router = useRouter();

const totalFormateado = computed(() => {
  if (!evento.value) return 0;
  return (evento.value.precio * cantidad.value).toLocaleString('es-CO');
});

onMounted(async () => {
  const res = await api.events.get(props.id);
  evento.value = res.data;
});

function formatFecha(fecha) {
  return new Date(fecha).toLocaleString('es-CO', { dateStyle: 'full', timeStyle: 'short' });
}

async function comprar() {
  error.value = '';
  successMsg.value = '';

  if (!auth.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: `/eventos/${props.id}` } });
    return;
  }

  comprando.value = true;
  try {
    await api.orders.create({ eventId: props.id, cantidadTickets: cantidad.value });
    successMsg.value = '¡Compra realizada! Revisa tu correo o tu perfil para ver tus entradas.';
    const res = await api.events.get(props.id);
    evento.value = res.data;
  } catch (e) {
    error.value = e.message;
  } finally {
    comprando.value = false;
  }
}
</script>
