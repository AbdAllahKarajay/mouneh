
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

const webDirectory = fileURLToPath(new URL(".", import.meta.url))

export default defineConfig(({ command, mode, isPreview }) => {
  const isDevServer = command === "serve" && !isPreview
  const env = isDevServer ? loadEnv(mode, webDirectory, ["DEV_API_TARGET", "API_PROXY_TARGET"]) : {}
  const backend = env.DEV_API_TARGET?.trim() || env.API_PROXY_TARGET?.trim() || "http://localhost:3000"
  // Proxy paths already contain the API prefix. Only the backend origin is needed here.
  const target = new URL(backend).origin

  return {
    devtools: {
      apply: "serve",
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      proxy: isDevServer
        ? {
            "^/api(?:/|$)": { target, changeOrigin: true },
            "^/media(?:/|$)": { target, changeOrigin: true },
            "^/backend(?:/|$)": {
              target,
              changeOrigin: true,
              rewrite: (url) => url.replace(/^\/backend/, "/api"),
            },
          }
        : undefined,
    },
  }
})
