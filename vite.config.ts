import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Cache headers for heavy static media served from /public (e.g. /collections/*).
// These assets use stable URLs, so a long browser cache avoids re-downloading
// large PNGs on every visit.
function staticMediaCache() {
  const cacheable = /\.(png|jpe?g|gif|webp|avif|svg|mp4|webm|ogv|mov)$/i
  return {
    name: 'static-media-cache',
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        if (req.url && cacheable.test(req.url) && req.url.startsWith('/collections')) {
          res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400')
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    staticMediaCache(),
  ],
  server: {
    watch: {
      usePolling: true,
      ignored: ["**/*.log", "**/*.err"],
    },
    proxy: {
      "/uploads": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  build: {
    // Keep prior hashed chunks so already-open SPA sessions can finish lazy route imports after deploys.
    emptyOutDir: false,
    target: "es2020",
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("@tiptap") || id.includes("tiptap")) return "editor";
          if (id.includes("react-router")) return "router";
          if (id.includes("framer-motion") || id.includes("gsap") || id.includes("lenis")) return "motion";
          if (id.includes("react-dom") || id.includes("react-is") || id.includes("scheduler")) return "react";
          return "vendor";
        },
      },
    },
  },
})