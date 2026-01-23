import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import ReactNativeWeb from 'vite-plugin-react-native-web';
import svgr from 'vite-plugin-svgr';

export default defineConfig(({ mode }) => {
  const DEV = mode !== 'production';

  return {
    plugins: [
      svgr(),
      ReactNativeWeb(),
      react({
        babel: {
          presets: ['module:@react-native/babel-preset'],
          plugins: ['@babel/plugin-proposal-export-namespace-from'],
        },
        include: [
          /src/,
          /node_modules\/react-native/,
          /node_modules\/@react-native/,
          /node_modules\/react-native-flash-message/,
          /node_modules\/react-native-gesture-handler/,
          /node_modules\/react-native-svg/,
          /node_modules\/@react-native-async-storage/,
        ],
      }),
    ],

    define: {
      __DEV__: DEV,
      global: 'globalThis',
    },

    resolve: {
      alias: {
        'react-native$': 'react-native-web',
        'react-native-linear-gradient$': 'react-native-web-linear-gradient',
        'victory-native': 'victory',
        'react-native-config': 'react-web-config',
        stream: 'stream-browserify',
        fs: 'browserify-fs',
        path: 'path-browserify',
      },
      extensions: ['.web.tsx', '.tsx', '.web.ts', '.ts', '.js'],
    },

    optimizeDeps: {
      include: [
        'react-native-flash-message',
        'react-native-gesture-handler',
        'react-native-svg',
        '@react-native-async-storage/async-storage',
      ],
    },

    build: {
      commonjsOptions: {
        transformMixedEsModules: true,
        include: [/react-native-flash-message/, /node_modules/],
      },
    },
  };
});
