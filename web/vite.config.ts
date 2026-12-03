import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Part B, dev only and off by default: forwards calls to DEV_API_TARGET (see .env.example).
  const target = loadEnv(mode, __dirname, "").DEV_API_TARGET
  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
    server: {
      proxy: target
        ? {
            "/api": { target, changeOrigin: true },
            "/media": { target, changeOrigin: true },
            "/backend": { target, changeOrigin: true, rewrite: (url) => url.replace(/^\/backend/, "/api") },
          }
        : undefined,
    },
  }
})
