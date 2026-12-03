import {defineConfig, type PreviewServer, type ViteDevServer} from 'vite'
import react from '@vitejs/plugin-react'
import checkout from './api/create-checkout-session.js'

function configureCheckout(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/create-checkout-session', checkout)
  server.middlewares.use((request, response, next) => {
    const url = new URL(request.url || '/', 'http://localhost')
    if (url.pathname !== '/preorder') return next()
    response.writeHead(308, { Location: '/preorder/' + url.search })
    response.end()
  })
}

export default defineConfig({
  plugins: [react(), {
    name: 'spur-checkout',
    configureServer: configureCheckout,
    configurePreviewServer: configureCheckout,
  }],
  build: { rollupOptions: { input: ['index.html', 'preorder/index.html'] } },
})
