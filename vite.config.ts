import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Em desenvolvimento, /api vai para o server.js local (npm start) ou direto para a API com VITE_API_PROXY.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": { target: process.env.VITE_API_PROXY || "http://localhost:3000", changeOrigin: true },
    },
  },
});
