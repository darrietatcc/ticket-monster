<template>
  <v-container class="py-6" max-width="1100">
    <!-- Encabezado con acción -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
      <div>
        <p class="section-label mb-1">Eventos</p>
        <h1 class="text-h5 font-weight-bold">Encuentra tu próxima entrada</h1>
      </div>
      <v-btn v-if="auth.isAdmin" prepend-icon="mdi-plus" to="/admin/eventos">
        Nuevo evento
      </v-btn>
    </div>

    <!-- Buscador -->
    <v-card class="pa-3 mb-6">
      <div class="d-flex ga-3 align-center flex-wrap">
        <v-text-field
          v-model="busqueda"
          placeholder="Busca por nombre…"
          prepend-inner-icon="mdi-magnify"
          hide-details
          class="flex-grow-1"
          style="min-width:240px;"
        />
        <v-btn prepend-icon="mdi-magnify">Buscar</v-btn>
      </div>
    </v-card>

    <!-- Cargando -->
    <v-card v-if="loading" class="pa-12 text-center">
      <v-progress-circular indeterminate color="primary" />
    </v-card>

    <!-- Listado en tabla -->
    <v-card v-else class="pa-0">
      <v-table class="admin-table">
        <thead>
          <tr>
            <th>Evento</th>
            <th>Fecha</th>
            <th>Precio</th>
            <th>Cupos</th>
            <th>Estado</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="evento in paginaEventos"
            :key="evento._id"
            class="event-row"
            @click="irADetalle(evento._id)"
          >
            <td>
              <div class="d-flex align-center ga-3 py-2">
                <v-avatar rounded="lg" size="40" color="#EEEDFB">
                  <v-img v-if="evento.imagen" :src="evento.imagen" cover />
                  <v-icon v-else size="20" color="primary">mdi-ticket-outline</v-icon>
                </v-avatar>
                <div>
                  <div class="font-weight-bold">{{ evento.nombre }}</div>
                  <div class="text-caption text-medium-emphasis">{{ evento.lugar }}</div>
                </div>
              </div>
            </td>
            <td class="ticket-date text-body-2">{{ formatFecha(evento.fecha) }}</td>
            <td class="ticket-amount font-weight-bold">${{ evento.precio?.toLocaleString('es-CO') }}</td>
            <td class="text-body-2">{{ cuposLibres(evento) }}/{{ evento.cantidadDisponible }}</td>
            <td>
              <v-chip size="small" variant="tonal" :color="estadoColor(evento)" class="status-chip">
                {{ estadoLabel(evento) }}
              </v-chip>
            </td>
            <td class="text-right">
              <v-btn size="small" variant="tonal" prepend-icon="mdi-eye-outline" @click.stop="irADetalle(evento._id)">
                Ver
              </v-btn>
            </td>
          </tr>

          <tr v-if="eventosFiltrados.length === 0">
            <td colspan="6" class="text-center text-medium-emphasis py-8">
              {{ busqueda ? 'Ningún evento coincide con tu búsqueda.' : 'No hay eventos disponibles por ahora.' }}
            </td>
          </tr>
        </tbody>
      </v-table>

      <div
        v-if="eventosFiltrados.length"
        class="d-flex align-center justify-space-between px-4 py-2 flex-wrap ga-2"
      >
        <span class="text-caption text-medium-emphasis">
          Viendo {{ rangoInicio }}-{{ rangoFin }} de {{ eventosFiltrados.length }}
        </span>
        <v-pagination
          v-if="totalPaginas > 1"
          v-model="page"
          :length="totalPaginas"
          :total-visible="5"
          density="comfortable"
          color="primary"
        />
      </div>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import { api } from '../services/api';

const PAGE_SIZE = 10;

const router = useRouter();
const auth = useAuthStore();
const eventos = ref([]);
const busqueda = ref('');
const loading = ref(true);
const page = ref(1);

const eventosFiltrados = computed(() => {
  const q = busqueda.value.trim().toLowerCase();
  if (!q) return eventos.value;
  return eventos.value.filter((e) => e.nombre.toLowerCase().includes(q));
});

const totalPaginas = computed(() => Math.max(1, Math.ceil(eventosFiltrados.value.length / PAGE_SIZE)));
const paginaEventos = computed(() =>
  eventosFiltrados.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE)
);
const rangoInicio = computed(() =>
  eventosFiltrados.value.length === 0 ? 0 : (page.value - 1) * PAGE_SIZE + 1
);
const rangoFin = computed(() => Math.min(page.value * PAGE_SIZE, eventosFiltrados.value.length));

// Al filtrar, la pagina actual puede quedar fuera de rango
watch(busqueda, () => { page.value = 1; });

onMounted(async () => {
  try {
    const res = await api.events.list();
    eventos.value = res.data;
  } finally {
    loading.value = false;
  }
});

function irADetalle(id) {
  router.push(`/eventos/${id}`);
}

function cuposLibres(e) {
  return Math.max(0, e.cantidadDisponible - e.cantidadVendida);
}

function formatFecha(fecha) {
  return new Date(fecha).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

function estadoLabel(e) {
  if (e.estado === 'cerrado') return 'No disponible';
  if (cuposLibres(e) <= 0) return 'Agotado';
  return 'Disponible';
}

function estadoColor(e) {
  if (e.estado === 'cerrado') return 'secondary';
  if (cuposLibres(e) <= 0) return 'warning';
  return 'success';
}
</script>
