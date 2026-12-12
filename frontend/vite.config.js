import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  envDir: '..',
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api' : 'http://localhost:3001'
    },
    allowedHosts: ["squad-94-project-3.onrender.com"]
  }
});
