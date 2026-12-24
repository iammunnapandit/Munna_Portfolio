import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Mirror the Vercel rewrite when running Vite locally.
function serveWedding(server) {
  server.middlewares.use((req, _res, next) => {
    req.url = req.url.replace(/^\/wedding\/?(?=\?|$)/, '/wedding/index.html')
    next()
  })
}

export default defineConfig({
  appType: 'mpa',
  plugins: [
    react(),
    {
      name: 'wedding',
      configureServer: serveWedding,
      configurePreviewServer: serveWedding,
    },
  ],
  server: {
    port: 3000,
  },
})
