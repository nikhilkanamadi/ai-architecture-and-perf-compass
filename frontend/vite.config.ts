import path from "path"
import react from "@vitejs/plugin-react-swc"
import { defineConfig } from "vite"

// GitHub Pages: set VITE_BASE to /repo-name/ when deploying to username.github.io/repo-name/
const base = process.env.VITE_BASE ?? "/"

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
