import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: command === 'build' ? [react(), viteSingleFile()] : [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
}))
