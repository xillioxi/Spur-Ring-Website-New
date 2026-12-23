(() => {
  const footer = document.querySelector('.site-footer')
  if (!footer) return
  const zh = document.documentElement.lang.startsWith('zh')
  const form = footer.querySelector('.sf-form')
  const note = footer.querySelector('#sf-note')
  const email = footer.querySelector('#sf-email')
  const initial = note.textContent
  email.addEventListener('input', () => { note.textContent = initial })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const subject = zh ? '申请订阅 Spur 动态' : 'Spur updates request'
    const body = (zh ? '我想接收 Spur 产品和发售动态。我的邮箱是 ' : 'Please send Spur news and release updates to ') + email.value.trim()
    const draft = form.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
    const link = document.createElement('a')
    link.href = draft
    link.textContent = form.action.slice('mailto:'.length)
    note.replaceChildren(zh ? '请发送邮件草稿。若未打开邮件应用，请联系 ' : 'Send the draft. If it didn’t open, email ', link)
    window.location.href = draft
  })

  const share = footer.querySelector('[data-share]')
  if (!navigator.share && !navigator.clipboard?.writeText) return
  const label = share.querySelector('span')
  const original = label.textContent
  const url = new URL(zh ? '/zh/' : '/', location.href).href
  let timer
  share.hidden = false
  share.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Spur Ring', url })
        return
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      label.textContent = zh ? '链接已复制' : 'Link copied'
      clearTimeout(timer)
      timer = setTimeout(() => { label.textContent = original }, 2500)
    } catch {
      window.prompt(zh ? '复制 Spur 链接' : 'Copy the Spur link', url)
    }
  })
})()
