import {defineConfig} from 'vite';
import config from './config/cracan.json' with {type:'json'};

export default defineConfig(({mode}) => ({
  build: {
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
  },
  define: {
    __SITE__: JSON.stringify('cracan'),
    __FIREBASE__: JSON.stringify(mode === 'test'
      ? {apiKey: 'demo-key', authDomain: 'demo-cracan.firebaseapp.com', projectId: 'demo-four-sites'}
      : config),
  },
}));
