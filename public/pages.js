(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector)
  const all = (selector, parent = document) => [...parent.querySelectorAll(selector)]
  const zh = document.documentElement.lang.startsWith('zh')
  const menu = $('.info-menu')
  const close = () => { menu.open = false }
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) close()
  })
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) close()
  })
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      close()
      $('summary', menu).focus()
    }
  })

  for (const button of all('[data-copy]')) {
    const target = document.getElementById(button.dataset.copy)
    const label = $('span', button)
    const original = label.textContent
    let timer
    button.hidden = false
    button.addEventListener('click', async () => {
      const value = ('value' in target ? target.value : target.innerText).trim()
      const show = message => {
        label.textContent = message
        clearTimeout(timer)
        timer = setTimeout(() => { label.textContent = original }, 2200)
      }
      if (!value) return show(zh ? '请先填写内容' : 'Enter some text first')
      try {
        await navigator.clipboard.writeText(value)
        show(zh ? '已复制' : 'Copied')
      } catch {
        if ('select' in target) target.select()
        else {
          const range = document.createRange()
          range.selectNodeContents(target)
          const selection = window.getSelection()
          selection.removeAllRanges()
          selection.addRange(range)
        }
        show(zh ? '请选择复制' : 'Use Copy on the selection')
      }
    })
  }

  // Both device cards and hardware annotations have a readable, expanded fallback.
  for (const container of all('[data-switch]')) {
    const buttons = all('button[aria-controls]', container)
    const pins = all('[data-part]')
    function choose(index) {
      buttons.forEach((button, i) => {
        const active = i === index
        const target = document.getElementById(button.getAttribute('aria-controls'))
        button.setAttribute('aria-expanded', String(active))
        target.hidden = !active
        if (pins[i]) pins[i].setAttribute('aria-pressed', String(active))
      })
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      const collapse = pins.length && button.getAttribute('aria-expanded') === 'true'
      choose(collapse ? -1 : i)
    }))
    pins.forEach((pin, i) => {
      pin.hidden = false
      pin.addEventListener('click', () => choose(i))
    })
    container.classList.add('interactive')
    choose(0)
  }

  const contact = $('#contact-form')
  if (contact) {
    const topic = $('#topic')
    const initialTopic = new URLSearchParams(location.search).get('topic')
    const match = [...topic.options].find(option => option.dataset.topic === initialTopic)
    if (match) {
      topic.value = match.value
      const localeLink = $('.info-header .language')
      localeLink.href = localeLink.pathname + '?topic=' + encodeURIComponent(initialTopic)
    }
    const message = $('#body')
    const status = $('[role="status"]', contact)
    const defaultStatus = status.textContent
    function update() {
      $('#topic-hint').textContent = topic.selectedOptions[0].dataset.hint
      status.textContent = defaultStatus
      message.setCustomValidity('')
    }
    contact.addEventListener('input', update)
    topic.addEventListener('change', update)
    update()
    contact.addEventListener('submit', event => {
      event.preventDefault()
      const text = message.value.trim()
      if (!text) {
        message.setCustomValidity(zh ? '请填写留言内容。' : 'Enter a message first.')
        return message.reportValidity()
      }
      status.textContent = zh ? '请在邮件应用里发送。如果未能打开，请复制留言并发送到页面上的邮箱。' : 'Send the draft in your email app. If it didn’t open, copy the message and email us directly.'
      location.href = contact.action + '?subject=' + encodeURIComponent(topic.value) + '&body=' + encodeURIComponent(text)
    })
  }

  const editor = $('#prompt-editor')
  if (editor) {
    const format = $('#format')
    const note = $('#note')
    const output = $('#prompt')
    function refresh() {
      const text = note.value.trim()
      output.textContent = text ? format.value + '\n\n' + text : (zh ? '输入一段转写文本即可生成提示词。' : 'Enter a transcript to build a prompt.')
      $('[data-copy]', editor).disabled = !text
    }
    note.addEventListener('input', refresh)
    format.addEventListener('change', refresh)
    refresh()
  }

  const faq = $('#faq-filter')
  if (faq) {
    const input = $('input', faq)
    const filters = all('[data-filter]', faq)
    const reset = $('#clear-search')
    const groups = all('#answers > section').map(section => ({
      section,
      items: all('details', section).map(item => [item, normalise(item.textContent)])
    }))
    let filter = 'all'
    function normalise(text) {
      return text.normalize('NFKC').toLowerCase().replace(/[-–]/g, ' ').trim()
    }
    function search() {
      const terms = normalise(input.value).split(/\s+/)
      let count = 0
      for (const {section, items} of groups) {
        const selected = filter === 'all' || filter === section.id
        let visible = 0
        for (const [item, content] of items) {
          item.hidden = !(selected && terms.every(term => content.includes(term)))
          if (!item.hidden) visible++
        }
        section.hidden = !visible
        count += visible
      }
      for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter))
      $('.no-match').hidden = count !== 0
      $('[role="status"]', faq).textContent = zh ? '共 ' + count + ' 个问题' : count + (count === 1 ? ' answer' : ' answers')
      reset.hidden = !input.value && filter === 'all'
    }
    filters.forEach(button => button.addEventListener('click', () => {
      filter = button.dataset.filter
      search()
    }))
    reset.addEventListener('click', () => {
      filter = 'all'
      input.value = ''
      input.focus()
      search()
    })
    input.addEventListener('input', search)
    faq.hidden = false
    search()
  }

  const help = $('.help-topics')
  if (help) {
    function openTopic() {
      const target = document.getElementById(location.hash.slice(1))
      if (!target || !help.contains(target) || target.tagName !== 'DETAILS') return
      for (const item of all('details', help)) item.open = item === target
      const alternate = $('.info-header .language')
      alternate.hash = target.id
      requestAnimationFrame(() => target.scrollIntoView({block: 'start'}))
    }
    window.addEventListener('hashchange', openTopic)
    openTopic()
  }

  const print = $('[data-print]')
  if (print) {
    const toc = $('.policy aside details')
    const narrowScreen = matchMedia('(max-width: 900px)')
    const setExpanded = () => { toc.open = !narrowScreen.matches }
    setExpanded()
    narrowScreen.addEventListener('change', setExpanded)
    print.hidden = false
    print.addEventListener('click', () => window.print())
    const links = all('.chapter-index a')
    const sections = links.map(link => document.getElementById(link.hash.slice(1)))
    let last
    function highlight() {
      const active = sections.filter(el => el.getBoundingClientRect().top < Math.min(160, innerHeight * .25)).length - 1
      if (active === last) return
      links[last]?.removeAttribute('aria-current')
      links[active]?.setAttribute('aria-current', 'location')
      last = active
    }
    window.addEventListener('scroll', highlight, {passive:true})
    highlight()
  }
})()
