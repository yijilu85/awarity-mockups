/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com
 */

import { createVuetify } from 'vuetify'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

/* Farben übernommen von https://awarity.mylab.th-luebeck.de/ */
export const awarityColors = {
  'background': '#fbf4ce',
  'on-background': '#103a51',
  'surface': '#fcf9e7',
  'on-surface': '#103a51',
  'primary': '#67917b',
  'on-primary': '#ffffff',
  'secondary': '#ffd521',
  'on-secondary': '#103a51',
  'accent': '#e3a328',
  'navy': '#103a51',
  'on-navy': '#ffffff',
  'sand': '#f6ebb9',
  'on-sand': '#103a51',
  'success': '#4f8a5f',
  'error': '#d83b19',
  'warning': '#e3a328',
  'info': '#103a51',
}

export default createVuetify({
  theme: {
    defaultTheme: 'awarity',
    // Farb-Klassen (bg-primary, text-navy …) werden für die color-Props der Komponenten benötigt
    utilities: true,
    themes: {
      awarity: {
        dark: false,
        colors: awarityColors,
      },
    },
  },
  defaults: {
    VBtn: {
      rounded: 'pill',
      elevation: 0,
    },
    VCard: {
      rounded: 'xl',
      flat: true,
    },
    VChip: {
      rounded: 'pill',
    },
  },
  display: {
    mobileBreakpoint: 'md',
    thresholds: {
      xs: 0,
      sm: 600,
      md: 840,
      lg: 1145,
      xl: 1545,
      xxl: 2138,
    },
  },
})
