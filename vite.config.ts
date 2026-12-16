
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      "@": fileURLToPath(
        new URL("./apps/beast-dapp/src", import.meta.url)
      ),
      "@shared": fileURLToPath(
        new URL("./packages/shared/src", import.meta.url)
      )
    }
  },

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true
  },

  preview: {
    host: "0.0.0.0",
    port: 4173
  },

  build: {
    outDir: "dist",
    sourcemap: true,
    emptyOutDir: true,
    target: "es2022"
  },

  define: {
    __BEAST_VERSION__: JSON.stringify("3.0.0")
  }
});
