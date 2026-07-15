<template>
  <v-container class="py-6 text-center">
    <p class="text-caption text-medium-emphasis mb-1">CONTROL DE INGRESO</p>
    <h1 class="text-h5 app-title font-weight-bold mb-6">Escanear ticket</h1>

    <v-card class="pa-8 mb-6" variant="outlined" rounded="lg">
      <v-icon icon="mdi-qrcode-scan" size="72" color="primary" class="mb-4" />
      <p class="text-body-2 text-medium-emphasis mb-4">
        Apunta la cámara al código QR del asistente para validar su ingreso.
      </p>
      <v-btn color="primary" size="large" block :loading="scanning" @click="startScan">
        Abrir cámara y escanear
      </v-btn>
    </v-card>

    <!-- Resultado del último escaneo -->
    <v-card v-if="resultado" class="pa-5" :color="resultadoColor" variant="tonal" rounded="lg">
      <v-icon :icon="resultadoIcon" size="40" class="mb-2" />
      <p class="text-h6 font-weight-bold mb-1">{{ resultadoTitulo }}</p>
      <p class="text-body-2 mb-1" v-if="resultado.ticket?.userId?.nombre">
        Asistente: <strong>{{ resultado.ticket.userId.nombre }}</strong>
      </p>
      <p class="text-body-2 mb-1" v-if="resultado.ticket?.eventId?.nombre">
        Evento: {{ resultado.ticket.eventId.nombre }}
      </p>
      <p class="text-caption ticket-code">{{ resultado.mensaje }}</p>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed } from 'vue';
import { BarcodeScanner, BarcodeFormat } from '@capacitor-mlkit/barcode-scanning';
import { api } from '../services/api';

const scanning = ref(false);
const resultado = ref(null); // { estado: 'ok' | 'ya_ingresado' | 'anulado' | 'error', ticket, mensaje }

const resultadoColor = computed(() => {
  const map = { ok: 'success', ya_ingresado: 'warning', anulado: 'error', error: 'error' };
  return map[resultado.value?.estado] || 'grey';
});

const resultadoIcon = computed(() => {
  const map = {
    ok: 'mdi-check-circle',
    ya_ingresado: 'mdi-alert-circle',
    anulado: 'mdi-close-circle',
    error: 'mdi-close-circle',
  };
  return map[resultado.value?.estado] || 'mdi-help-circle';
});

const resultadoTitulo = computed(() => {
  const map = {
    ok: '✅ Ingreso permitido',
    ya_ingresado: '⚠️ Ticket ya usado',
    anulado: '⛔ Ticket anulado',
    error: '⛔ QR inválido',
  };
  return map[resultado.value?.estado] || '';
});

async function ensurePermisos() {
  const { camera } = await BarcodeScanner.checkPermissions();
  if (camera === 'granted') return true;

  const solicitado = await BarcodeScanner.requestPermissions();
  return solicitado.camera === 'granted';
}

async function startScan() {
  resultado.value = null;

  const tienePermiso = await ensurePermisos();
  if (!tienePermiso) {
    resultado.value = { estado: 'error', mensaje: 'Se necesita permiso de cámara para escanear.' };
    return;
  }

  scanning.value = true;
  try {
    // scan() abre la UI nativa de la cámara y devuelve el resultado directamente.
    const { barcodes } = await BarcodeScanner.scan({ formats: [BarcodeFormat.QrCode] });

    if (!barcodes.length) {
      resultado.value = { estado: 'error', mensaje: 'No se detectó ningún código QR.' };
      return;
    }

    const qrPayload = barcodes[0].rawValue;
    await validarEnBackend(qrPayload);
  } catch (e) {
    resultado.value = { estado: 'error', mensaje: e.message || 'Error al abrir la cámara.' };
  } finally {
    scanning.value = false;
  }
}

async function validarEnBackend(qrPayload) {
  try {
    const res = await api.scan.scan(qrPayload);
    resultado.value = { estado: 'ok', ticket: res.data.ticket, mensaje: res.message };
  } catch (e) {
    // El backend distingue "ya_ingresado" y "anulado" en e.message; el ticket
    // detallado no viaja en el error simple del api-client, solo el mensaje.
    const esYaIngresado = e.message.toLowerCase().includes('ya fue ingresado');
    resultado.value = {
      estado: esYaIngresado ? 'ya_ingresado' : 'anulado',
      mensaje: e.message,
    };
  }
}
</script>
