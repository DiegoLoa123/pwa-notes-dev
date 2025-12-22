import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa';
import svgr from "vite-plugin-svgr";
import react from '@vitejs/plugin-react'
import path from "path";
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    svgr(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",          // registra el SW automáticamente
      devOptions: {
        enabled: true,                 // permite probar PWA en modo dev
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
      manifest: {
        name: 'Bloc Notes PWA',
        short_name: 'NotesProDev',
        start_url: "/",
        display: "standalone",
        background_color: "#006e3e",
        theme_color: "#005c31",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  }
})
