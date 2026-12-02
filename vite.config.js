import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { DEFAULT_BASE_PATH } from './shared/wallpaper-constants.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: env.VITE_BASE_PATH || DEFAULT_BASE_PATH,
    plugins: [react()],
    server: {
      host: '0.0.0.0'
    },
    preview: {
      host: '0.0.0.0'
    }
  };
});
