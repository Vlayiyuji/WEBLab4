import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';

const pushProxy = {
  '/api/push': {
    target: 'http://localhost:3001',
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [solid()],
  build: {
    manifest: 'vite-manifest.json',
  },
  server: {
    allowedHosts: ['.trycloudflare.com'],
    proxy: pushProxy,
  },
  preview: {
    allowedHosts: ['.trycloudflare.com'],
    proxy: pushProxy,
  },
   test: {
    environment: 'jsdom',
    globals: true, 
    setupFiles: './src/setupTests.js',
    transformMode: {
      web: [/\.[jt]sx?$/],
    },
    deps: {
      registerNodeLoader: true,
      inline: [/solid-js/],
    },
  },
});
