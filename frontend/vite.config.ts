import path from "path"
import react from "@vitejs/plugin-react-swc"
import { defineConfig } from "vite"

// GitHub Pages: set VITE_BASE to /repo-name/ when deploying to username.github.io/repo-name/
const base = process.env.VITE_BASE ?? "/"
// Output to repo root docs/ for "Deploy from a branch" with folder /docs
const outDir = process.env.VITE_OUT_DIR ?? "dist"

export default defineConfig({
  base,
  build: { outDir },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
