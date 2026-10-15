import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(
      // Under Vitest, leave absolute /public URLs (e.g. /logo.png) as plain strings instead of imports.
      process.env.VITEST ? { template: { transformAssetUrls: { includeAbsolute: false } } } : {}
    ),
  ],
  server: {
    // Dev only: forward API calls to the Laravel server so the browser stays same-origin.
    proxy: {
      '/api': process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:8000',
      '/robots.txt': process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:8000',
      '/sitemap.xml': process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:8000',
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/frontend/**/*.spec.js'],
  },
})
