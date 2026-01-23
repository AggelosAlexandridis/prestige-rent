import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  define: {
    global: 'window',
  },

  plugins: [react()],

  resolve: {
    alias: {
      'react-native$': 'react-native-web',
      '@': path.resolve(__dirname, './src'),
    },
  },

  optimizeDeps: {
    include: ['react-native-web'],
  },

  build: {
    commonjsOptions: {
      include: [/node_modules/, /react-native-flash-message/],
      transformMixedEsModules: true,
    },
  },

  esbuild: {
    jsx: 'automatic',
    loader: 'jsx',
  },
});
