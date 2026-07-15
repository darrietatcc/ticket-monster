<template>
  <v-card rounded="lg" @click="$emit('click')" style="cursor:pointer;" class="event-card">
    <v-img :src="evento.imagen || placeholder" height="160" cover />
    <v-card-text>
      <p class="text-h6 app-title font-weight-bold mb-1">{{ evento.nombre }}</p>
      <p class="text-body-2 text-medium-emphasis mb-2">{{ evento.lugar }}</p>
      <div class="d-flex justify-space-between align-center">
        <span class="ticket-date text-body-2">{{ formatFecha(evento.fecha) }}</span>
        <span class="ticket-amount font-weight-bold">${{ evento.precio?.toLocaleString('es-CO') }}</span>
      </div>
      <v-chip
        size="small"
        class="mt-2"
        :color="evento.cuposDisponibles > 0 ? 'success' : 'error'"
        variant="tonal"
      >
        {{ evento.cuposDisponibles > 0 ? evento.cuposDisponibles + ' cupos disponibles' : 'Agotado' }}
      </v-chip>
    </v-card-text>
  </v-card>
</template>

<script setup>
defineProps({ evento: { type: Object, required: true } });
defineEmits(['click']);

const placeholder = 'https://placehold.co/600x300/4F46E5/FFFFFF?text=Evento';

function formatFecha(fecha) {
  return new Date(fecha).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}
</script>

<style scoped>
.event-card {
  border: 1px solid #e9ebf2;
  box-shadow: 0 1px 3px rgba(23, 26, 40, 0.05);
  transition: box-shadow 0.2s ease, transform 0.15s ease;
}

.event-card:hover {
  box-shadow: 0 6px 18px rgba(23, 26, 40, 0.1);
  transform: translateY(-2px);
}
</style>
