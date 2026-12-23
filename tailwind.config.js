/** Tokens de diseño de CuentaClara con las medidas de CrucePass (ver src/ui/tokens.ts). */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  // El tema claro/oscuro lo elige la app (Preferencias), no el sistema.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        marca: {
          DEFAULT: '#0ea5e9',
          primario: '#0ea5e9',
          secundario: '#0369a1',
          claro: '#7dd3fc',
          suave: '#e0f2fe',
          oscuro: '#082f49',
        },
        fondo: '#f1f5f9',
        superficie: '#ffffff',
        tinta: '#0f172a',
        gris: '#64748b',
        linea: '#e2e8f0',
        exito: '#16a34a',
        peligro: '#dc2626',
        deuda: '#ea580c',
        aviso: '#d97706',
        dorado: '#fbbf24',
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
      },
      spacing: {
        xs: '4px',
        s: '8px',
        m: '12px',
        l: '16px',
        xl: '20px',
        xxl: '24px',
      },
      boxShadow: {
        tarjeta: '0 4px 16px rgba(15, 23, 42, 0.07)',
        pie: '0 -4px 16px rgba(15, 23, 42, 0.08)',
        boton: '0 6px 12px rgba(3, 105, 161, 0.28)',
        barra: '0 6px 16px rgba(0, 0, 0, 0.25)',
        flotante: '0 4px 10px rgba(3, 105, 161, 0.45)',
      },
      fontFamily: {
        normal: ['Nunito_400Regular'],
        media: ['Nunito_600SemiBold'],
        negrita: ['Nunito_700Bold'],
        extra: ['Nunito_800ExtraBold'],
      },
      maxWidth: {
        contenido: '960px',
        hoja: '560px',
      },
    },
  },
  plugins: [],
};
