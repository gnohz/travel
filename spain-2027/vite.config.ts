import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/travel/spain-2027/',
  plugins: [react()],
  build: { target: 'safari16', sourcemap: true },
});
