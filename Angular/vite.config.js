import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig({
  plugins: [angular()],
  server: {
    host: true,  // permite acces de la toate adresele
    port: 4200,
    allowedHosts: [
      'philip-unrosed-ava.ngrok-free.dev', // domeniul exact din eroare
      '.ngrok-free.app',                    // orice alt subdomeniu ngrok
      '.ngrok-free.dev'
    ],
  },
});
