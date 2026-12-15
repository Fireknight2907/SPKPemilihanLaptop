import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';
const ogImageUrl = vercelHost ? `https://${vercelHost}/logo.jpg` : '/logo.jpg';

const injectOgImage = {
  name: 'inject-og-image',
  transformIndexHtml(html) {
    return html.replace(/%OG_IMAGE%/g, ogImageUrl);
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), injectOgImage],
  server: {
    port: 3001,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
