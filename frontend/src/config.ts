/**
 * API base URL for backend. Empty = same origin (e.g. when proxied or on same host).
 * For local dev, Vite can proxy or use full URL. For GitHub Pages, set VITE_API_BASE_URL
 * at build time to your deployed API (e.g. https://your-api.fly.dev).
 */
export const API_BASE_URL =
  typeof import.meta.env.VITE_API_BASE_URL === "string" &&
  import.meta.env.VITE_API_BASE_URL.length > 0
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "")
    : "http://localhost:8000"
