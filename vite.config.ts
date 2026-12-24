import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    // PWA (24 Des 2026): e-modul dapat dipasang di layar utama dan dibuka tanpa internet.
    // Seluruh kerangka aplikasi, gambar, dan animasi (±11 MB) diunduh di latar belakang saat e-modul
    // pertama kali dibuka, sehingga semua halaman dapat dibuka tanpa internet (keputusan pengguna 24 Des).
    // Video YouTube, Google Form, dan pencarian Google tetap butuh internet.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'E-modul Interaktif Fisika Termodinamika',
        short_name: 'Termodinamika',
        description: 'E-modul interaktif fisika materi termodinamika untuk murid SMA kelas XI dengan model STEM-CTL.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0A0A0A',
        theme_color: '#1B1640',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: [
          '**/*.{js,css,html,woff2}',
          'favicon.svg',
          'pwa-192x192.png',
          'peta-konsep.png',
          'media/**/*.{svg,png,jpeg,jpg,webp}',
          'anim/**/*.{svg,png,webp,json}',
        ],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Video (.mp4/.webm) tidak disimpan karena diputar dengan permintaan sebagian (range request).
            urlPattern: ({ sameOrigin, url }) =>
              sameOrigin &&
              !/\.(mp4|webm)$/.test(url.pathname) &&
              (url.pathname.startsWith('/media/') || url.pathname.startsWith('/anim/') || url.pathname === '/peta-konsep.png'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'media-emodul', expiration: { maxEntries: 400 } },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
