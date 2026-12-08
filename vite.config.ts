import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'EcoFénix Red',
        short_name: 'EcoFénix',
        description: 'Alerta temprana comunitaria contra incendios forestales',
        lang: 'es',
        start_url: '/app',
        scope: '/',
        display: 'standalone',
        background_color: '#f9fafb',
        theme_color: '#14532d',
        icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: {
        navigateFallback: '/index.html',
        // Nunca cachear Supabase: los datos de emergencia deben ser siempre en vivo.
        navigateFallbackDenylist: [/^\/rest\//, /^\/auth\//],
      },
    }),
  ],
})
