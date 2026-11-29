import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    css: false,
    setupFiles: ["./src/test/setup.js"],
    include: ["src/**/*.test.{js,jsx}"],
    // El API de los tests es el deploy de pruebas; los handlers de MSW lo interceptan.
    env: {
      VITE_API_URL: "https://huarike-api.pomareda.dev/api/v1",
    },
  },
});
