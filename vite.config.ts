import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { normalizePath, defineConfig, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import checkout from './api/create-checkout-session.js'
import homeCopy from './shared/home-copy.json'
import prices from './shared/ring-price.json'
import { pagesFor } from './shared/page-copy.mjs'
import { siteFor, siteStyles } from './shared/site.mjs'

// Render the same linked documents for development and for the static Vercel build.
function withSiteStyles(html: string) {
  return html.replace('</head>', siteStyles + '</head>').replace('<body>', '<body id="top">')
}

const entries = new Map<string, string>()
const footers = new Map<boolean, (key: string) => string>()
for (const zh of [false, true]) {
  const base = zh ? 'zh/' : ''
  const pages = pagesFor(zh, prices)
  const { page, footer, policy } = siteFor(zh, pages)
  footers.set(zh, footer)
  for (const [slug, content] of Object.entries(pages)) {
    entries.set(base + slug + '/index.html', page(slug, content))
  }
  for (const slug of ['terms', 'privacy']) {
    const path = base + slug + '/index.html'
    entries.set(path, policy(slug, readFileSync('public/' + path, 'utf8')))
  }
}
const byId = new Map([...entries].map(([key, html]) => [normalizePath(resolve(key)), html]))

// Each locale gets static HTML, including the declarative shadow DOM on the homepage.
// The /zh/ entries reuse the same source markup and JS bundles as English.
function storefront(): Plugin {
  return {
    name: 'spur-storefront',
    enforce: 'pre',
    resolveId(id) {
      if (!id.endsWith('.html')) return
      const path = normalizePath(resolve(id))
      if (byId.has(path)) return path
    },
    load(id) { return byId.get(id) },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!/^\/(zh\/)?(preorder\/)?(index\.html)?$/.test(ctx.path)) return html
        const zh = ctx.path.startsWith('/zh/')
        const preorder = ctx.path.includes('/preorder/')
        if (zh) html = readFileSync(preorder ? 'preorder/index.html' : 'index.html', 'utf8')
        const footer = footers.get(zh)!(preorder ? 'preorder' : '')
        html = withSiteStyles(html)
        if (preorder) {
          html = html.replace('</body>', footer + '</body>')
          html = html.replace('</head>', `  <link rel="alternate" hreflang="en" href="https://www.hispurring.com/preorder/" />
    <link rel="alternate" hreflang="zh-Hans" href="https://www.hispurring.com/zh/preorder/" />
  </head>`)
          return zh ? html.replace('<html lang="en">', '<html lang="zh-CN">')
            .replace(/<title>.*?<\/title>/, '<title>预订 SPUR 智能戒指</title>') : html
        }
        return html.replace('{{siteFooter}}', footer).replace(/\{\{(\w+)\}\}/g, (_, key: keyof typeof homeCopy) => {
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
    const path = url.pathname.slice(1)
    if (/^(zh|(?:zh\/)?preorder)$/.test(path) || entries.has(path + '/index.html')) {
      response.writeHead(308, { Location: url.pathname + '/' + url.search })
      return response.end()
    }
    const key = path.endsWith('/') ? path + 'index.html' : path
    const source = entries.get(key)
    if (source && 'transformIndexHtml' in server) {
      server.transformIndexHtml('/' + key, source).then(html => {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        response.end(html)
      }).catch(next)
      return
    }
    if (source) request.url = '/' + key + url.search
    next()
  })
}

export default defineConfig({
  plugins: [storefront(), react(), {
    name: 'spur-checkout',
    configureServer: configureCheckout,
    configurePreviewServer: configureCheckout,
  }],
  build: { rollupOptions: { input: ['index.html', 'preorder/index.html', 'zh/index.html', 'zh/preorder/index.html', ...entries.keys()] } },
})
