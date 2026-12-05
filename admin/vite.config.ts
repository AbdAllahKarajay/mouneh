import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

export default defineConfig(({ mode }) => {
  // Dev only: the local Backend allows just the website origin (CORS), so the dashboard calls it
  // through this server. Set VITE_API_BASE_URL=/api/v1 and DEV_API_TARGET in .env.local.
  // /socket.io (with WebSocket upgrades) is proxied too, for the realtime sockets (docs/api/REALTIME.md;
  // approved by Farah 2026-12-05).
  const target = loadEnv(mode, __dirname, "").DEV_API_TARGET
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": path.resolve(__dirname, "./src") },
    },
    server: {
      port: 5174,
      strictPort: true,
      proxy: target
        ? { "/api": target, "/media": target, "/socket.io": { target, ws: true, changeOrigin: true } }
        : undefined,
    },
  }
})
