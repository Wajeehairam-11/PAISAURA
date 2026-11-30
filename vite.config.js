import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'prompt',
      manifest: false,

      includeAssets: [
        'manifest.webmanifest',
        'paisaura-full-icon-192.png',
        'paisaura-full-icon-512.png',
      ],
    }),
  ],
})