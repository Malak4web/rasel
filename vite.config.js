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
  test: {
    environment: 'jsdom',
    include: ['tests/frontend/**/*.spec.js'],
  },
})
