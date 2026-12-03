import { build } from "vite"
import { fileURLToPath, pathToFileURL } from "node:url"
import { resolve } from "node:path"

const root = fileURLToPath(new URL("../", import.meta.url))
const output = resolve(root, "node_modules/.tmp/api-test")
await build({
  configFile: false,
  root,
  logLevel: "error",
  resolve: { alias: { "@": resolve(root, "src") } },
  define: {
    "import.meta.env.VITE_API_BASE_URL": JSON.stringify("http://moneh.test/api/v1"),
  },
  build: {
    ssr: "scripts/api.integration.ts",
    outDir: output,
    emptyOutDir: true,
    copyPublicDir: false,
  },
})

await import(pathToFileURL(resolve(output, "api.integration.js")).href)
