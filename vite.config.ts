import { defineConfig } from 'vite';

const BUILD_ID = Date.now().toString(36);

export default defineConfig({
  // Cloudflare Pages serves from the root; BASE_PATH only for hosting under a sub-path.
  base: process.env.BASE_PATH || '/',
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  build: {
    target: 'es2020',
    rollupOptions: {
      // Static legal pages next to the app, linked from every footer.
      input: Object.fromEntries(
        ['index', 'konto', 'admin', 'impressum', 'datenschutz', 'nutzungsbedingungen', 'widerruf'].map((n) => [n, `${n}.html`]),
      ),
    },
  },
  plugins: [
    {
      // version.json lets an open or cached page notice that a newer deploy exists.
      name: 'build-version',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) });
      },
    },
  ],
});
