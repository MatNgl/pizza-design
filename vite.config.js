import { defineConfig } from 'vite';
// Chemins relatifs : le site vit sous https://<compte>.github.io/pizza-design/. Trois pages : la roue, le catalogue, la commande.
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900, rollupOptions: { input: ['index.html', 'catalogue.html', 'commande.html'] } } });
