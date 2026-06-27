import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        about: path.resolve(__dirname, 'about.html'),
        portfolio: path.resolve(__dirname, 'portfolio.html'),
        services: path.resolve(__dirname, 'services.html'),
        press: path.resolve(__dirname, 'press.html'),
        project: path.resolve(__dirname, 'project.html'),
        testimonials: path.resolve(__dirname, 'testimonials.html'),
      },
    },
    outDir: 'dist',
  },
});
