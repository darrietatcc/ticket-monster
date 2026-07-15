<template>
  <!-- max-width 1100: mismo ancho que /eventos y /admin/eventos.
       Antes era 720, que dejaba cada entrada en ~360px y estrujaba el QR. -->
  <v-container class="py-6" max-width="1100">
    <!-- Encabezado -->
    <div class="mb-6">
      <p class="section-label mb-1">Mi cuenta</p>
      <h1 class="text-h5 font-weight-bold">{{ auth.user?.nombre }}</h1>
      <p class="text-body-2 text-medium-emphasis mb-0">{{ auth.user?.email }}</p>
    </div>

    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
      <h2 class="text-h6 font-weight-bold mb-0">Mis entradas</h2>
      <span v-if="!loading && tickets.length" class="text-caption text-medium-emphasis">
        {{ tickets.length }} {{ tickets.length === 1 ? 'entrada' : 'entradas' }}
      </span>
    </div>

    <div v-if="loading" class="text-center py-12">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-row v-else>
      <!-- Una entrada por fila hasta lg: la tarjeta respira y el QR se ve grande -->
      <v-col v-for="ticket in ticketsConQr" :key="ticket._id" cols="12" lg="6">
        <TicketCard
          :ticket="ticket"
          :evento="ticket.eventId"
          :qr-image="ticket.qrImage"
          :qr-size="150"
        />
      </v-col>

      <v-col v-if="tickets.length === 0" cols="12">
        <v-card class="pa-10 text-center">
          <span class="panel-icon d-inline-flex mb-3"><v-icon size="18">mdi-ticket-outline</v-icon></span>
          <p class="text-body-1 font-weight-bold mb-1">Aún no tienes entradas</p>
          <p class="text-body-2 text-medium-emphasis mb-4">
            Explora los eventos disponibles y compra tu primera entrada.
          </p>
          <v-btn to="/eventos" prepend-icon="mdi-magnify">Ver eventos</v-btn>
        </v-card>
      </v-col>
    </v-row>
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
