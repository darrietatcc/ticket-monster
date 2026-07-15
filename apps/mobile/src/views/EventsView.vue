<template>
  <v-container class="py-8">
    <p class="text-caption text-medium-emphasis mb-1">PRÓXIMOS EVENTOS</p>
    <h1 class="text-h4 app-title font-weight-bold mb-6">Encuentra tu próxima entrada</h1>

    <v-row v-if="!loading">
      <v-col v-for="evento in eventos" :key="evento._id" cols="12" sm="6" md="4">
        <EventCard :evento="evento" @click="$router.push(`/eventos/${evento._id}`)" />
      </v-col>

      <v-col v-if="eventos.length === 0" cols="12">
        <v-alert type="info" variant="tonal">No hay eventos disponibles por ahora.</v-alert>
      </v-col>
    </v-row>

    <v-row v-else>
      <v-col cols="12" class="text-center py-12">
        <v-progress-circular indeterminate color="primary" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { EventCard } from '@ticket-app/shared-ui';
import { api } from '../services/api';

const eventos = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await api.events.list();
    eventos.value = res.data;
  } finally {
    loading.value = false;
  }
});
</script>
