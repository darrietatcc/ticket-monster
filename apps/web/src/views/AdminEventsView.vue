<template>
  <v-container class="py-6" max-width="1100">
    <!-- Breadcrumb -->
    <p class="text-body-2 mb-2">
      <router-link to="/eventos" class="crumb-link">Eventos</router-link>
      <span class="mx-1 text-medium-emphasis">›</span>
      <span class="text-medium-emphasis">{{ editando ? 'Editar' : 'Nuevo' }}</span>
    </p>

    <!-- Encabezado con acciones -->
    <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
      <h1 class="text-h5 font-weight-bold d-flex align-center">
        {{ editando ? `Editar · ${form.nombre || 'Evento'}` : 'Nuevo evento' }}
        <v-chip
          v-if="editando"
          size="small"
          variant="tonal"
          :color="form.estado === 'activo' ? 'success' : 'secondary'"
          class="status-chip ml-3"
        >
          {{ form.estado === 'activo' ? 'Disponible' : 'Cerrado' }}
        </v-chip>
      </h1>
      <div class="d-flex ga-2">
        <v-btn v-if="editando" variant="outlined" prepend-icon="mdi-arrow-left" @click="cancelarEdicion">
          Volver
        </v-btn>
        <v-btn prepend-icon="mdi-check" :loading="loading" @click="guardar">
          {{ editando ? 'Guardar cambios' : 'Crear' }}
        </v-btn>
      </div>
    </div>

    <!-- Tab activa -->
    <div class="mb-5">
      <span class="tab-pill tab-pill--active">
        <v-icon size="16" class="mr-1">mdi-information-outline</v-icon>
        Información básica
      </span>
    </div>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" density="compact">{{ error }}</v-alert>
    <v-alert v-if="successMsg" type="success" variant="tonal" class="mb-4" density="compact">{{ successMsg }}</v-alert>

    <!-- Panel: información del evento -->
    <v-card class="pa-6 mb-6">
      <div class="d-flex align-center mb-5">
        <span class="panel-icon"><v-icon size="18">mdi-ticket-outline</v-icon></span>
        <h2 class="text-h6 font-weight-bold ml-3">Información del evento</h2>
      </div>

      <v-row dense>
        <v-col cols="12" md="6">
          <div class="field-label">Nombre del evento <span class="req">*</span></div>
          <v-text-field v-model="form.nombre" placeholder="Nombre" hide-details="auto" class="mb-3" />
        </v-col>
        <v-col cols="12" md="6">
          <div class="field-label">Lugar <span class="req">*</span></div>
          <v-text-field v-model="form.lugar" placeholder="Recinto, dirección" hide-details="auto" class="mb-3" />
        </v-col>
        <v-col cols="12" md="6">
          <div class="field-label">Fecha y hora <span class="req">*</span></div>
          <v-text-field v-model="form.fecha" type="datetime-local" hide-details="auto" class="mb-3" />
        </v-col>
        <v-col cols="12" md="6">
          <div class="field-label">Precio por entrada <span class="req">*</span></div>
          <v-text-field v-model.number="form.precio" type="number" placeholder="0" hide-details="auto" class="mb-3" />
        </v-col>
        <v-col cols="12" md="6">
          <div class="field-label">Cupos disponibles <span class="req">*</span></div>
          <v-text-field v-model.number="form.cantidadDisponible" type="number" placeholder="100" hide-details="auto" class="mb-3" />
        </v-col>
        <v-col cols="12" md="6">
          <div class="field-label">URL de imagen</div>
          <v-text-field v-model="form.imagen" placeholder="https://…" hide-details="auto" class="mb-3" />
        </v-col>
        <v-col cols="12">
          <div class="field-label">Descripción</div>
          <v-textarea v-model="form.descripcion" placeholder="Describe el evento…" rows="4" hide-details="auto" />
        </v-col>
      </v-row>
    </v-card>

    <!-- Panel: estado -->
    <v-card v-if="editando" class="pa-6 mb-6">
      <div class="d-flex align-center mb-5">
        <span class="panel-icon"><v-icon size="18">mdi-map-marker-outline</v-icon></span>
        <h2 class="text-h6 font-weight-bold ml-3">Estado del evento</h2>
      </div>
      <div class="state-row d-flex align-center justify-space-between pa-4">
        <div>
          <div class="font-weight-bold">Evento disponible</div>
          <div class="text-caption text-medium-emphasis">
            Controla si el evento acepta compras en la plataforma.
          </div>
        </div>
        <v-switch v-model="estadoActivo" color="primary" hide-details inset />
      </div>
    </v-card>

    <!-- Listado de eventos -->
    <p class="section-label mb-1">Eventos</p>
    <h2 class="text-h6 font-weight-bold mb-4">Todos los eventos</h2>

    <v-card class="pa-0">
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
          <tr v-for="e in paginaEventos" :key="e._id">
            <td>
              <div class="d-flex align-center ga-3 py-2">
                <v-avatar rounded="lg" size="40" color="#EEEDFB">
                  <v-img v-if="e.imagen" :src="e.imagen" cover />
                  <v-icon v-else size="20" color="primary">mdi-ticket-outline</v-icon>
                </v-avatar>
                <div>
                  <div class="font-weight-bold">{{ e.nombre }}</div>
                  <div class="text-caption text-medium-emphasis">{{ e.lugar }}</div>
                </div>
              </div>
            </td>
            <td class="ticket-date text-body-2">{{ formatFecha(e.fecha) }}</td>
            <td class="ticket-amount font-weight-bold">${{ e.precio?.toLocaleString('es-CO') }}</td>
            <td>{{ e.cantidadVendida }}/{{ e.cantidadDisponible }}</td>
            <td>
              <v-chip size="small" variant="tonal" :color="estadoColor(e)" class="status-chip">
                {{ estadoLabel(e) }}
              </v-chip>
            </td>
            <td class="text-right">
              <v-btn size="small" variant="tonal" prepend-icon="mdi-pencil" @click="editar(e)">Editar</v-btn>
            </td>
          </tr>
          <tr v-if="eventos.length === 0">
            <td colspan="6" class="text-center text-medium-emphasis py-6">Aún no hay eventos.</td>
          </tr>
        </tbody>
      </v-table>

      <div class="d-flex align-center justify-space-between px-4 py-2 flex-wrap">
        <span class="text-caption text-medium-emphasis">
          Viendo {{ rangoInicio }}-{{ rangoFin }} de {{ eventos.length }}
        </span>
        <v-pagination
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
import { reactive, ref, computed, onMounted } from 'vue';
import { api } from '../services/api';

const PAGE_SIZE = 10;

const formVacio = {
  nombre: '',
  descripcion: '',
  lugar: '',
  fecha: '',
  precio: null,
  cantidadDisponible: null,
  imagen: '',
  estado: 'activo',
};

const form = reactive({ ...formVacio });
const editandoId = ref(null);
const editando = computed(() => editandoId.value !== null);

const eventos = ref([]);
const page = ref(1);
const error = ref('');
const successMsg = ref('');
const loading = ref(false);

const estadoActivo = computed({
  get: () => form.estado === 'activo',
  set: (v) => { form.estado = v ? 'activo' : 'cerrado'; },
});

const totalPaginas = computed(() => Math.max(1, Math.ceil(eventos.value.length / PAGE_SIZE)));
const paginaEventos = computed(() =>
  eventos.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE)
);
const rangoInicio = computed(() => (eventos.value.length === 0 ? 0 : (page.value - 1) * PAGE_SIZE + 1));
const rangoFin = computed(() => Math.min(page.value * PAGE_SIZE, eventos.value.length));

onMounted(cargarEventos);

async function cargarEventos() {
  const res = await api.events.list();
  eventos.value = res.data;
}

function formatFecha(fecha) {
  return new Date(fecha).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

function estadoLabel(e) {
  if (e.estado === 'cerrado') return 'No disponible';
  if (e.cantidadDisponible - e.cantidadVendida <= 0) return 'Agotado';
  return 'Disponible';
}

function estadoColor(e) {
  if (e.estado === 'cerrado') return 'secondary';
  if (e.cantidadDisponible - e.cantidadVendida <= 0) return 'warning';
  return 'success';
}

function toDatetimeLocal(fecha) {
  const d = new Date(fecha);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function editar(e) {
  editandoId.value = e._id;
  Object.assign(form, {
    nombre: e.nombre,
    descripcion: e.descripcion,
    lugar: e.lugar,
    fecha: toDatetimeLocal(e.fecha),
    precio: e.precio,
    cantidadDisponible: e.cantidadDisponible,
    imagen: e.imagen || '',
    estado: e.estado,
  });
  error.value = '';
  successMsg.value = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelarEdicion() {
  editandoId.value = null;
  Object.assign(form, { ...formVacio });
  error.value = '';
  successMsg.value = '';
}

async function guardar() {
  error.value = '';
  successMsg.value = '';
  loading.value = true;
  try {
    const payload = { ...form, fecha: new Date(form.fecha).toISOString() };
    if (editando.value) {
      await api.events.update(editandoId.value, payload);
      successMsg.value = 'Cambios guardados correctamente.';
    } else {
      delete payload.estado;
      await api.events.create(payload);
      successMsg.value = 'Evento creado correctamente.';
      Object.assign(form, { ...formVacio });
    }
    await cargarEventos();
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}
</script>
