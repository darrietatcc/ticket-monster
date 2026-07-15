import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import { createVuetify } from 'vuetify';
// Sin esto, Vuetify no registra ningun componente: cada <v-card>, <v-btn>,
// <v-table>... queda sin resolver y la vista se renderiza vacia. La alternativa
// es vite-plugin-vuetify (auto-import + treeshaking), que no esta instalado.
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';

/**
 * Identidad visual "SaaS claro": fondo gris-azulado suave, tarjetas blancas
 * con borde sutil (.panel), primario índigo y botones píldora (.app-btn).
 * Tipografía Inter para todo; IBM Plex Mono solo para datos duros
 * (códigos de ticket, montos, fechas). Ver assets/global.css.
 */
export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'saas',
    themes: {
      saas: {
        dark: false,
        colors: {
          background: '#F5F6FA',
          surface: '#FFFFFF',
          primary: '#4F46E5',
          'primary-darken-1': '#4038C7',
          secondary: '#6B7080',
          accent: '#7C6FF0',
          error: '#E5484D',
          success: '#30A46C',
          warning: '#F5A623',
          info: '#0091FF',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'pill', color: 'primary', variant: 'flat', class: 'app-btn' },
    VCard: { rounded: 'lg', elevation: 0, class: 'panel' },
    VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VTextarea: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VChip: { rounded: 'pill' },
  },
});
