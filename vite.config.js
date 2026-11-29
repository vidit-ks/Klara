import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@mediapipe/tasks-vision')) return 'vision'
          if (id.includes('framer-motion')) return 'motion'
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
})
