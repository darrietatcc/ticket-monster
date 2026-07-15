<template>
  <v-card class="ticket-stub" elevation="3">
    <div class="d-flex">
      <div class="pa-4 flex-grow-1 ticket-info">
        <div class="d-flex justify-space-between align-start ga-2">
          <div class="flex-grow-1">
            <p class="text-caption text-medium-emphasis mb-0">EVENTO</p>
            <p class="text-h6 app-title font-weight-bold mb-1">{{ evento?.nombre }}</p>
            <p class="text-body-2 ticket-date mb-0">
              {{ formatFecha(evento?.fecha) }} · {{ evento?.lugar }}
            </p>
          </div>
          <!-- flex-shrink-0: sin esto el chip se corta ("VÁLI…") en tarjetas estrechas -->
          <v-chip
            :color="chipColor"
            size="small"
            variant="flat"
            class="text-uppercase flex-shrink-0"
          >
            {{ estadoLabel }}
          </v-chip>
        </div>

        <div class="ticket-divider my-3" />

        <div class="d-flex align-center justify-space-between ga-2">
          <div>
            <p class="text-caption text-medium-emphasis mb-0">CÓDIGO</p>
            <p class="ticket-code text-body-2 mb-0">{{ ticket?.codigoUuid?.slice(0, 8) }}…</p>
          </div>
          <slot name="actions" />
        </div>
      </div>

      <div v-if="qrImage" class="pa-3 d-flex align-center justify-center" style="background:#fff;">
        <img
          :src="qrImage"
          alt="QR del ticket"
          :width="qrSize"
          :height="qrSize"
          class="ticket-qr"
        />
      </div>
    </div>
  </v-card>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  ticket: { type: Object, required: true },
  evento: { type: Object, default: null },
  qrImage: { type: String, default: null },
  // Por defecto 88 para no alterar el movil; la web pide uno mas grande.
  qrSize: { type: [Number, String], default: 88 },
});

const estadoLabel = computed(() => {
  const map = { emitido: 'Válido', ingresado: 'Usado', anulado: 'Anulado' };
  return map[props.ticket?.estado] || props.ticket?.estado;
});

const chipColor = computed(() => {
  const map = { emitido: 'success', ingresado: 'grey', anulado: 'error' };
  return map[props.ticket?.estado] || 'grey';
});

function formatFecha(fecha) {
  if (!fecha) return '';
  return new Date(fecha).toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
</script>
