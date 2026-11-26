/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Configuración de Vitest (las pruebas usan la misma configuración que Vite)
  test: {
    environment: 'jsdom', // simula el DOM de un navegador
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
