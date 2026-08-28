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
})