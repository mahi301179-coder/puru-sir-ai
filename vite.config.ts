import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import ncertScannerPlugin from "./vite-plugin-ncert-scanner";
import vectorApiPlugin from "./vite-plugin-vector-api";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    proxy: {
      "/webhook": {
        target: "https://mahi301179.app.n8n.cloud",
        changeOrigin: true,
      },
      "/webhook-test": {
        target: "https://mahi301179.app.n8n.cloud",
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(), 
    mode === "development" && componentTagger(),
    ncertScannerPlugin(),
    vectorApiPlugin()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
