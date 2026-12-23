import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Load main stylesheet asynchronously (critical above-the-fold styles are inlined in index.html)
function asyncCssPlugin() {
  return {
    name: 'async-css',
    enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(
        /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/g,
        '<link rel="preload" as="style" crossorigin href="$1" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link rel="stylesheet" crossorigin href="$1"></noscript>'
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(
      // Under Vitest, leave absolute /public URLs (e.g. /logo.png) as plain strings instead of imports.
      process.env.VITEST ? { template: { transformAssetUrls: { includeAbsolute: false } } } : {}
    ),
    asyncCssPlugin(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/vue') || id.includes('node_modules/@vue') || id.includes('node_modules/pinia')) {
            return 'vue-vendor'
          }
          if (id.includes('node_modules/axios')) {
            return 'http-vendor'
          }
        },
      },
    },
  },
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
