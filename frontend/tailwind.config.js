/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts,scss}"
  ],
  // Safelist dynamic classes used with [ngClass] bindings
  safelist: [
    // Navy palette
    { pattern: /bg-navy-(700|800|900|950)/ },
    { pattern: /text-navy-(200|300|400|500|600)/ },
    { pattern: /border-navy-(600|700|800)/ },
    // Gold palette
    { pattern: /bg-gold-(500|400)/ },
    { pattern: /text-gold-(300|400|500)/ },
    { pattern: /border-gold-(500)/ },
    // Status colors (flight, ticket, badge)
    { pattern: /bg-(emerald|amber|red|purple|blue|gray|orange|slate)-(400|500|600)\/[0-9]+/ },
    { pattern: /text-(emerald|amber|red|purple|blue|gray|orange|slate)-(300|400)/ },
    { pattern: /border-(emerald|amber|red|purple|blue|gray|orange|slate)-(500|600)/ },
    { pattern: /border-l-(emerald|amber|red|purple|blue|gray|orange)-(400|500)/ },
    // Figma status badges (safelist so [ngClass] dynamic bindings are not purged)
    'bg-status-confirmed', 'text-status-confirmed',
    'bg-status-pending', 'text-status-pending',
    'bg-status-en-curso', 'text-status-en-curso',
    'bg-status-completed', 'text-status-completed',
    'bg-status-cancelled', 'text-status-cancelled',
    // Animation
    'animate-pulse', 'animate-spin', 'animate-enter',
  ],
  theme: {
    extend: {
      colors: {
        // ── Figma "Expertia Travel" design system tokens ──────────────────────
        // primary: rojo carmín (#C0392B). Superficies de marca: navbar, hero, footer,
        // botones CTA principales y barra de progreso activa.
        primary: {
          50:  '#fdf2f1',
          100: '#fce4e2',
          200: '#f9cac7',
          300: '#f4a09b',
          400: '#ec6d66',
          500: '#df4038',
          600: '#c0392b',   // ← color base Figma (#C0392B)
          700: '#a12f24',
          800: '#85271e',
          900: '#6e251f',
        },
        // brand: azul marino (#1E3A5F). Textos fuertes, encabezados, iconos y superficies secundarias.
        brand: {
          50:  '#f0f5fa',
          100: '#e9eef5',   // fondo sección info (#E9EEF5)
          200: '#d6dfe9',   // borde inputs (#D6DFE9)
          300: '#d1dce9',   // texto subtítulo hero / links footer (#D1DCE9)
          400: '#446081',   // barra rewards fondo (#446081)
          500: '#245fa2',   // estado EN_CURSO texto (#245FA2)
          600: '#1e3a5f',   // azul marino base (#1E3A5F)
          700: '#182b43',   // texto principal (#182B43)
          800: '#0f1f30',
          900: '#071320',
        },
        // accent: salmón/hover (#EDB39F). Hover nav activo, barra rewards relleno.
        accent: {
          50:  '#fdf5f2',
          100: '#fce9e2',
          200: '#f9d3c5',
          300: '#f4b89f',   // supertítulo hero / hover (#E7B9A9 ~ cercano)
          400: '#edb39f',   // hover nav activo / barra rewards (#EDB39F)
          500: '#e7b9a9',   // supertítulo hero (#E7B9A9)
          600: '#c9896e',
          700: '#ae6248',
          800: '#8f4e39',
          900: '#6e3c2d',
        },
        // success: verde (#287053 / fondo #EAF5EE)
        success: {
          50:  '#eaf5ee',   // fondo badge Confirmado (#EAF5EE)
          100: '#d1fae5',
          200: '#a7f3d0',
          500: '#10b981',
          600: '#287053',   // texto badge Confirmado (#287053)
          700: '#1f5c43',
          800: '#065f46',
        },
        // Status badge tokens (Figma exact values)
        status: {
          'confirmed-bg':  '#EAF5EE',
          'confirmed-fg':  '#287053',
          'pending-bg':    '#FFF4D6',
          'pending-fg':    '#8A6117',
          'en-curso-bg':   '#EAF1FB',
          'en-curso-fg':   '#245FA2',
          'completed-bg':  '#EDF0F4',
          'completed-fg':  '#536174',
          'cancelled-bg':  '#FCEBE8',
          'cancelled-fg':  '#A7342C',
        },
        // Paletas heredadas del sistema anterior (docs/HEREDADO.md). No usar en pantallas nuevas.
        navy: {
          950: '#050d1a',
          900: '#0a1628',
          800: '#0f2040',
          700: '#162d58',
          600: '#1e3d70',
          500: '#2452a0',
          400: '#3366c2',
          300: '#5580d0',
          200: '#8aaae0',
        },
        gold: {
          700: '#8a6428',
          600: '#a07830',
          500: '#c9a84c',
          400: '#d4b96a',
          300: '#e0cc94',
          200: '#f0e4c0',
          100: '#faf5e8',
        },
      },
      fontFamily: {
        sans: ['Inter', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        // Niveles de elevación de la maqueta: tarjeta en reposo, tarjeta elegida y paneles fijos.
        card: '0 4px 12px -2px rgba(10, 37, 64, 0.04), 0 2px 4px -1px rgba(10, 37, 64, 0.02)',
        raised: '0 12px 24px -4px rgba(10, 37, 64, 0.08), 0 4px 8px -2px rgba(10, 37, 64, 0.03)',
        float: '0 20px 32px -8px rgba(10, 37, 64, 0.12)',
      },
      animation: {
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-in-top': 'slideInTop 0.4s ease-out',
        'fade-in': 'fadeIn 0.3s ease-in',
        'pulse-dot': 'pulseDot 2s infinite',
      },
      keyframes: {
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInTop: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
    },
  },
  plugins: [],
}
