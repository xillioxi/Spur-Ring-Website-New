import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import checkout from './api/create-checkout-session.js'
import homeCopy from './shared/home-copy.json'

// Each locale gets static HTML, including the declarative shadow DOM on the homepage.
// The /zh/ entries reuse the same source markup and JS bundles as English.
function storefront(): Plugin {
  return {
    name: 'spur-storefront',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!/^\/(zh\/)?(preorder\/)?(index\.html)?$/.test(ctx.path)) return html
        const zh = ctx.path.startsWith('/zh/')
        const preorder = ctx.path.includes('/preorder/')
        if (zh) html = readFileSync(preorder ? 'preorder/index.html' : 'index.html', 'utf8')
        if (preorder) {
          html = html.replace('</head>', `  <link rel="alternate" hreflang="en" href="https://www.hispurring.com/preorder/" />
    <link rel="alternate" hreflang="zh-Hans" href="https://www.hispurring.com/zh/preorder/" />
  </head>`)
          return zh ? html.replace('<html lang="en">', '<html lang="zh-CN">')
            .replace(/<title>.*?<\/title>/, '<title>预订 SPUR 智能戒指</title>') : html
        }
        return html.replace(/\{\{(\w+)\}\}/g, (_, key: keyof typeof homeCopy) => {
          const value = homeCopy[key]?.[zh ? 'zh' : 'en']
          if (!value) throw new Error('Missing storefront translation for ' + key)
          return value
        })
      },
    },
  }
}

function configureCheckout(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/create-checkout-session', checkout)
  server.middlewares.use((request, response, next) => {
    const url = new URL(request.url || '/', 'http://localhost')
    if (/^\/(zh|(?:zh\/)?(?:preorder|terms|privacy))$/.test(url.pathname)) {
      response.writeHead(308, { Location: url.pathname + '/' + url.search })
      return response.end()
    }
    // Serve public policy documents directly during development, as Vercel does in dist.
    if (/^\/(?:zh\/)?(?:terms|privacy)\/$/.test(url.pathname)) {
      request.url = url.pathname + 'index.html' + url.search
    }
    next()
  })
}

export default defineConfig({
  plugins: [storefront(), react(), {
    name: 'spur-checkout',
    configureServer: configureCheckout,
    configurePreviewServer: configureCheckout,
  }],
  build: { rollupOptions: { input: ['index.html', 'preorder/index.html', 'zh/index.html', 'zh/preorder/index.html'] } },
})
