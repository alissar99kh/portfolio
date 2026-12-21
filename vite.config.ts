import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' makes the build work both at username.github.io and at username.github.io/repo-name/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
