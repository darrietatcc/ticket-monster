<template>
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
        en {{ compras.length }} {{ compras.length === 1 ? 'compra' : 'compras' }}
      </span>
    </div>

    <div v-if="loading" class="text-center py-12">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <!-- Un panel desplegable por transaccion de compra -->
    <v-expansion-panels
      v-else-if="compras.length"
      v-model="abiertos"
      multiple
      flat
      class="order-panels"
    >
      <v-expansion-panel v-for="compra in compras" :key="compra.id" :value="compra.id">
        <v-expansion-panel-title>
          <div class="d-flex align-center justify-space-between flex-grow-1 flex-wrap ga-3 pr-2">
            <div class="d-flex align-center ga-3">
              <span class="panel-icon"><v-icon size="18">mdi-ticket-confirmation-outline</v-icon></span>
              <div>
                <div class="text-subtitle-1 font-weight-bold">{{ compra.evento?.nombre }}</div>
                <div class="panel-sub">
                  Compra · {{ formatFechaCompra(compra.orden?.createdAt) }} ·
                  {{ compra.tickets.length }}
                  {{ compra.tickets.length === 1 ? 'entrada' : 'entradas' }}
                </div>
              </div>
            </div>

            <div class="d-flex align-center ga-4 flex-wrap">
              <span v-if="compra.orden" class="ticket-amount font-weight-bold">
                ${{ compra.orden.total?.toLocaleString('es-CO') }}
              </span>
              <v-chip
                v-if="compra.orden"
                size="small"
                variant="tonal"
                :color="pagoColor(compra.orden.estadoPago)"
                class="status-chip"
              >
                {{ pagoLabel(compra.orden.estadoPago) }}
              </v-chip>
            </div>
          </div>
        </v-expansion-panel-title>

        <v-expansion-panel-text>
          <v-row>
            <v-col v-for="ticket in compra.tickets" :key="ticket._id" cols="12" lg="6">
              <TicketCard
                :ticket="ticket"
                :evento="ticket.eventId"
                :qr-image="ticket.qrImage"
                :qr-size="150"
              />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <v-card v-else class="pa-10 text-center">
      <span class="panel-icon d-inline-flex mb-3"><v-icon size="18">mdi-ticket-outline</v-icon></span>
      <p class="text-body-1 font-weight-bold mb-1">Aún no tienes entradas</p>
      <p class="text-body-2 text-medium-emphasis mb-4">
        Explora los eventos disponibles y compra tu primera entrada.
      </p>
      <v-btn to="/eventos" prepend-icon="mdi-magnify">Ver eventos</v-btn>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { TicketCard } from '@ticket-app/shared-ui';
import { useAuthStore } from '../store/auth';
import { api } from '../services/api';

const auth = useAuthStore();
const tickets = ref([]);
const ticketsConQr = ref([]);
const loading = ref(true);
// Paneles abiertos (v-model con multiple). Todas las compras arrancan cerradas.
const abiertos = ref([]);

/**
 * Agrupa las entradas por orden de compra. El backend ya las devuelve ordenadas
 * por fecha descendente, y Map conserva el orden de insercion, asi que la compra
 * mas reciente queda arriba.
 */
const compras = computed(() => {
  const grupos = new Map();

  for (const t of ticketsConQr.value) {
    // orderId viene populado (objeto); se contempla el string por si acaso.
    const orden = t.orderId && typeof t.orderId === 'object' ? t.orderId : null;
    const id = orden?._id || t.orderId || 'sin-orden';

    if (!grupos.has(id)) {
      grupos.set(id, { id, orden, evento: t.eventId, tickets: [] });
    }
    grupos.get(id).tickets.push(t);
  }

  return [...grupos.values()];
});

function formatFechaCompra(fecha) {
  if (!fecha) return 'fecha no disponible';
  return new Date(fecha).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function pagoLabel(estado) {
  const map = { pagado: 'Pagado', pendiente: 'Pago pendiente', cancelado: 'Cancelado' };
  return map[estado] || estado;
}

function pagoColor(estado) {
  const map = { pagado: 'success', pendiente: 'warning', cancelado: 'error' };
  return map[estado] || 'secondary';
}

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
