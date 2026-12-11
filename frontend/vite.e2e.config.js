import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// Configuration reservee aux tests E2E : port dedie 5174 et proxy /api
// vers le backend de test isole (port 3001, base tasktimer_test).
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: { '/api': 'http://localhost:3001' },
  },
});
