import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { resolve } from "node:path";

const fullReloadPlugin = () => ({
  name: "full-reload",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleHotUpdate({ server }: any) {
    server.ws.send({ type: "full-reload" });
    return [];
  },
});

// https://vite.dev/config/
export default defineConfig({
  root: "app",
  appType: "spa",
  plugins: [
    fullReloadPlugin(),
    react(),
    VitePWA({
      strategies: "injectManifest",
      injectRegister: "auto",
      srcDir: "src",
      filename: "sw.ts",
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.ico",
        "icon.svg",
        "apple-touch-icon-180x180.png",
      ],
      manifest: {
        name: "天干地支 - Sexagenary Lookup",
        short_name: "天干地支",
        description: "Chinese Sexagenary Lookup Tool",
        theme_color: "#ffffff",
        background_color: "#ffffff",
        display: "standalone",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "pwa-64x64.png",
            sizes: "64x64",
            type: "image/png",
          },
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        categories: ["productivity", "reference"],
        shortcuts: [
          {
            name: "Open App",
            short_name: "Open",
            description: "Open the Sexagenary Lookup tool",
            url: "/",
            icons: [
              {
                src: "/pwa-192x192.png",
                sizes: "192x192",
                type: "image/png",
              },
            ],
          },
        ],
      },
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,json,wasm}"],
        maximumFileSizeToCacheInBytes: 5000000,
      },
      devOptions: {
        enabled: false,
        type: "module",
        suppressWarnings: false,
      },
    }),
  ],
  server: {
    host: "0.0.0.0",
  },
  worker: {
    format: "es",
  },
  resolve: {
    alias: {
      "react-dom/client": resolve(
        import.meta.dirname,
        "node_modules/react-dom/profiling",
      ),
      "scheduler/tracing": resolve(
        import.meta.dirname,
        "node_modules/scheduler/tracing-profiling",
      ),
    },
  },
  build: {
    rollupOptions: {
      // external: ["temporal-polyfill"],
      output: {
        advancedChunks: {
          groups: [
            {
              name: "react",
              test: (id: string) => {
                return /[\\/]node_modules[\\/](react|react-dom)[\\/]/.test(id);
              },
            },
            {
              name: "vendor",
              test: (id: string) => {
                return /[\\/]node_modules[\\/]/.test(id);
              },
            },
          ],
        },
      },
    },
  },
});
