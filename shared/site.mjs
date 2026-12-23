import { renderBody } from './page-layouts.mjs'
import { appStore, contact, profiles } from './page-copy.mjs'

const origin = 'https://www.hispurring.com'
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const icon = body => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
const arrow = icon('<path d="M5 12h14m-6-6 6 6-6 6"/>')
const out = icon('<path d="M6 18 18 6M7 6h11v11"/>')
const phone = icon('<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M11 18.5h2"/>')
const share = icon('<path d="M12 15V2m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/>')
const down = icon('<path d="M12 3v13m-5-5 5 5 5-5M4 20h16"/>')

export const siteStyles = '<link rel="stylesheet" href="/src/site.css">'

export function siteFor(zh, pages) {
  const t = (en, cn) => zh ? cn : en
  const base = zh ? '/zh/' : '/'
  const other = zh ? '/' : '/zh/'
  const groups = [
    [t('About', '关于我们'), ['our-thinking', 'press', 'careers', 'contact']],
    ['Spur', ['preorder', 'a-day-with-spur', 'building-spur']],
    [t('Resources', '资源'), ['downloads', 'support', 'connectors', 'security', 'faqs']]
  ]
  const labels = { preorder: t('Shop', '选购'), terms: t('Terms', '服务条款'), privacy: t('Privacy', '隐私政策') }

  function footer(current) {
    const link = key => `<a href="${base}${key}/"${key === current ? ' aria-current="page"' : ''}>${escape(labels[key] || pages[key].title)}</a>`
    const socials = Object.entries(profiles).filter(([, url]) => url)
      .map(([name, url]) => `<a href="${escape(url)}">${escape(name)}</a>`).join('')
    return `<footer class="site-footer" id="footer">
  <div class="sf-inner">
    <div class="sf-top">
      <div class="sf-updates">
        <p class="sf-label">${t('Stay Updated', '订阅动态')}</p>
        <label for="sf-email">${t('Early updates and exclusive drops', '抢先了解新品与发售消息')}</label>
        <form class="sf-form" action="mailto:${contact}" method="post" enctype="text/plain">
          <input id="sf-email" type="email" name="email" aria-label="${t('Email address', '电子邮箱')}" autocomplete="email" required maxlength="254"
            placeholder="${t('Email address', '电子邮箱')}" aria-describedby="sf-note">
          <button type="submit" aria-label="${t('Open email to request updates', '撰写订阅邮件')}">${arrow}</button>
        </form>
        <p id="sf-note" role="status">${t('Send the draft in your email app to request updates.', '请在邮件应用中发送草稿，完成订阅申请。')}</p>
      </div>
      ${groups.map(([name, keys]) => `<div class="sf-group" role="navigation" aria-label="${name}">
        <p class="sf-label">${name}</p>${keys.map(link).join('')}
      </div>`).join('\n      ')}
    </div>
    <div class="sf-bottom">
      <div class="sf-legal"><span>© 2026 Spur</span>${['terms', 'privacy', 'cookies'].map(link).join('')}</div>
      <div class="sf-social">${socials}
        <button type="button" data-share hidden>${share}<span aria-live="polite">${t('Share Spur', '分享 Spur')}</span></button>
        <a href="#top">${t('Back to top', '返回顶部')} ${icon('<path d="M12 20V4m-6 6 6-6 6 6"/>')}</a>
      </div>
      <a class="sf-app" href="${appStore || base + 'downloads/'}">${phone} ${t('Spur for iPhone', 'Spur iPhone 版')}</a>
    </div>
  </div>
</footer>
<script defer src="/site.js"></script>`
  }

  function linkTo({ href, text, download }, style = 'info-link') {
    return `<a class="${style}" href="${escape(href)}"${download ? ' download' : ''}>${escape(text)}${download ? down : href.startsWith('/') ? arrow : out}</a>`
  }

  const shelf = {
    'our-thinking': ['a-day-with-spur', 'building-spur'], press: ['contact', 'building-spur'],
    careers: ['our-thinking', 'building-spur'], contact: ['support', 'faqs'],
    'a-day-with-spur': ['connectors', 'building-spur'], 'building-spur': ['our-thinking', 'preorder'],
    downloads: ['support', 'security'], support: ['faqs', 'contact'],
    connectors: ['a-day-with-spur', 'security'], security: ['privacy', 'contact'],
    faqs: ['support', 'contact'], cookies: ['privacy', 'terms'],
    terms: ['privacy', 'contact'], privacy: ['cookies', 'security']
  }
  function route(key, current) {
    return `<a href="${base}${key}/"${key === current ? ' aria-current="page"' : ''}>${escape(labels[key] || pages[key].title)}${arrow}</a>`
  }

  function header(slug) {
    return `<a href="#content" class="skip-link">${t('Skip to content', '跳至正文')}</a>
    <header class="info-header">
      <a class="info-brand" href="${base}" aria-label="${t('Spur home', 'Spur 首页')}">spur.</a>
      <details class="info-menu">
        <summary>${t('Explore', '探索')} ${icon('<path d="m6 9 6 6 6-6"/>')}</summary>
        <nav aria-label="${t('Explore Spur', '探索 Spur')}">${groups.map(([name, keys]) =>
          `<div><p>${name}</p>${keys.map(key => route(key, slug)).join('')}</div>`).join('')}</nav>
      </details>
      <a class="language" href="${other}${slug}/" lang="${t('zh-CN', 'en')}" hreflang="${t('zh-Hans', 'en')}">${t('简体中文', 'English')}</a>
      <a class="info-order" href="${base}preorder/">${t('Pre-order', '预订')}</a>
    </header>`
  }

  function page(slug, content) {
    const path = slug + '/'
    const { title, lead } = content
    const category = groups.find(([, keys]) => keys.includes(slug))?.[0] || t('Website', '网站说明')
    const body = renderBody(slug, content, { t, base, category, escape, linkTo, icon, arrow, down, contact })
    return `<!DOCTYPE html>
<html lang="${t('en', 'zh-CN')}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} — Spur Ring</title>
  <link rel="icon" href="/favicon.ico?v=3" sizes="16x16 32x32 48x48">
  <link rel="icon" type="image/png" sizes="96x96" href="/spur-ring-96.png?v=3">
  <link rel="icon" type="image/svg+xml" sizes="any" href="/spur-ring.svg?v=3">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=3">
  <meta name="description" content="${escape(lead)}">
  <link rel="canonical" href="${origin}${base}${path}">
  <link rel="alternate" hreflang="en" href="${origin}/${path}">
  <link rel="alternate" hreflang="zh-Hans" href="${origin}/zh/${path}">
  ${siteStyles}
  <link rel="stylesheet" href="/src/pages.css">
  <script defer src="/pages.js"></script>
</head>
<body class="info-page page-${slug}" id="top">
  ${header(slug)}
  <main id="content">
    ${body}
    <nav class="related" aria-label="${t('Related pages', '相关页面')}">
      <p>${t('Explore further', '继续探索')}</p>
      ${shelf[slug].map(key => route(key)).join('')}
    </nav>
  </main>
  ${footer(slug)}
</body>
</html>`
  }

  // Keep policy wording in the original approved documents.
  function policy(slug, source) {
    const article = source.match(/<article>([\s\S]+?)<\/article>/)?.[1]
    const title = article?.match(/<h1>([^<]+)<\/h1>/)?.[1]
    if (!title) throw new Error('Missing policy article in ' + slug)
    return page(slug, { title, article, lead: title + ' — CoOrca Ltd. hk' })
  }
  return { page, footer, policy }
}
