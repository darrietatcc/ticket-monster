import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import { createVuetify } from 'vuetify';

/**
 * Identidad visual: "stub de ticket" — plum profundo + ámbar de sello,
 * tipografía Space Grotesk (display) + Inter (cuerpo) + IBM Plex Mono
 * (códigos de ticket, monto, fecha) para que los datos "duros" se lean
 * como datos, no como texto decorativo.
 */
export default createVuetify({
  theme: {
    defaultTheme: 'stub',
    themes: {
      stub: {
        dark: false,
        colors: {
          background: '#F6F5F9',
          surface: '#FFFFFF',
          primary: '#4B3F72',
          'primary-darken-1': '#362D54',
          secondary: '#2E2A4D',
          accent: '#F2A93B',
          error: '#C64B4B',
          success: '#3E8E5A',
          warning: '#E0A400',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg', style: 'text-transform:none; letter-spacing:0;' },
    VCard: { rounded: 'lg' },
  },
});
