import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";

// `npm run dev:https` sets VITE_HTTPS=1 so a phone on the same Wi-Fi can use the microphone.
const https = process.env.VITE_HTTPS === "1";
const API_PORT = Number(process.env.PORT || 8080);

export default defineConfig({
  plugins: [react(), ...(https ? [basicSsl()] : [])],
  server: {
    host: true,
    port: 5175,
    proxy: { "/api": { target: `http://127.0.0.1:${API_PORT}`, changeOrigin: true } },
  },
  build: { target: "es2022" },
});
