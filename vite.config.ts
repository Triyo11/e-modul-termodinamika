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
    // Kerangka aplikasi (HTML, JS, CSS, huruf) disimpan saat pertama dibuka; gambar dan animasi
    // disimpan saat pertama kali ditampilkan. Video YouTube dan Google Form tetap butuh internet.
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
        globPatterns: ['**/*.{js,css,html,woff2}', 'favicon.svg', 'pwa-192x192.png', 'media/logo-uny.png'],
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
