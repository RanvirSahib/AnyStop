import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(rootDir, 'website/frontend');

// https://vitejs.dev/config/
export default defineConfig({
  root: frontendDir,
  envDir: rootDir,
  publicDir: path.resolve(frontendDir, 'public'),
  plugins: [react()],
  server: {
    port: 3005,
    host: true, // Accessible locally and over local network
  },
  preview: {
    port: 3005,
    host: true,
  },
  build: {
    outDir: path.resolve(rootDir, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          icons: ['lucide-react']
        }
      }
    }
  }
});
