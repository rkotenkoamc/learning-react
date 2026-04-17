import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: {
    proxy: {
      // Requests to http://localhost:5173/api will be sent to http://localhost:3000/api
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
  
});
