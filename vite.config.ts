import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';

/**
 * Shared by `dev` and `preview` so `npm run tunnel` works with either.
 * The port is fixed because the tunnel script points at it.
 */
const network = {
  host: '0.0.0.0',
  port: 5173,
  strictPort: true,
  // Quick tunnels get a random subdomain on every start.
  allowedHosts: ['.trycloudflare.com'],
};

export default defineConfig({
  base: './',
  // `assets/` holds curated game files produced by `npm run assets`; served from the site root.
  publicDir: 'assets',
  plugins: [Icons({ compiler: 'raw', scale: 1 })],
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  server: network,
  preview: network,
  build: { target: 'es2022', assetsDir: 'bundle', chunkSizeWarningLimit: 1600 },
});
