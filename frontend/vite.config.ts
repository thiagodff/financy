import { fileURLToPath, URL } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  server: {
    proxy: { "/graphql": "http://localhost:4000" },
  },
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    entries: ["index.html", "tests/fixtures/index.html"],
    include: [
      "react",
      "react-dom/client",
      "@base-ui/react/button",
      "@base-ui/react/input",
      "@base-ui/react/select",
      "@base-ui/react/merge-props",
      "@base-ui/react/use-render",
    ],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})
