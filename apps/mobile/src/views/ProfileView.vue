<template>
  <v-container class="py-8" max-width="720">
    <p class="text-caption text-medium-emphasis mb-1">MI CUENTA</p>
    <h1 class="text-h4 app-title font-weight-bold mb-1">{{ auth.user?.nombre }}</h1>
    <p class="text-body-2 text-medium-emphasis mb-6">{{ auth.user?.email }}</p>

    <h2 class="text-h6 font-weight-bold mb-4">Mis entradas</h2>

    <v-row v-if="!loading">
      <v-col v-for="ticket in ticketsConQr" :key="ticket._id" cols="12" md="6">
        <TicketCard :ticket="ticket" :evento="ticket.eventId" :qr-image="ticket.qrImage" />
      </v-col>

      <v-col v-if="tickets.length === 0" cols="12">
        <v-alert type="info" variant="tonal">Aún no tienes entradas. ¡Explora los eventos disponibles!</v-alert>
        <v-btn class="mt-4" color="primary" to="/eventos">Ver eventos</v-btn>
      </v-col>
    </v-row>

    <div v-else class="text-center py-12">
      <v-progress-circular indeterminate color="primary" />
    </div>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { TicketCard } from '@ticket-app/shared-ui';
import { useAuthStore } from '../store/auth';
import { api } from '../services/api';

const auth = useAuthStore();
const tickets = ref([]);
const ticketsConQr = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await api.tickets.mine();
    tickets.value = res.data;

    // Se pide el QR de cada ticket para mostrarlo directamente en el perfil.
    ticketsConQr.value = await Promise.all(
      tickets.value.map(async (t) => {
        try {
          const qrRes = await api.tickets.qr(t._id);
          return { ...t, qrImage: qrRes.data.qrImage };
        } catch {
          return { ...t, qrImage: null };
        }
      })
    );
  } finally {
    loading.value = false;
  }
});
</script>
