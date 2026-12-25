import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dashboard's server side, started with `npm run dev:api`.
const api = 'http://127.0.0.1:8787'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': api, '/uploads': api },
    // Uploads and saved content must not reload the page while you work.
    watch: { ignored: ['**/public/uploads/**', '**/ashandevpro-data/**'] },
  },
  build: {
    rolldownOptions: {
      input: { site: 'index.html', admin: 'admin/index.html' },
    },
  },
})
