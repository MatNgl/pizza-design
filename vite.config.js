import { defineConfig } from 'vite';
// Chemins relatifs : le site vit sous https://<compte>.github.io/pizza-design/
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900 } });
