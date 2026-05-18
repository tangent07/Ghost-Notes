import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Tauri expects a fixed port and no automatic browser opening.
export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      // Don't watch the Rust side from Vite.
      ignored: ["**/src-tauri/**"],
    },
  },
  // Produce a relative-path build so Tauri can load it from the bundled assets.
  build: {
    target: "es2021",
    outDir: "dist",
    emptyOutDir: true,
  },
});
