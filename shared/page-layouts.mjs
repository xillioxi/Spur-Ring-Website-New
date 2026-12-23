// Page-specific sections are static first. pages.js adds filtering, copying and draft editing.
export function renderBody(slug, page, ui) {
  const { t, base, category, escape: esc, linkTo, icon, arrow, down, contact } = ui
  const { title, lead, rows, action, topics } = page
  const intro = (extra = '') => `<div class="page-intro">
    <p class="kicker">${esc(category)}</p><h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p>${extra}
  </div>`
  const detail = ([name, text, link]) => `<section class="detail"><h2>${esc(name)}</h2><p>${esc(text)}</p>${link ? linkTo(link) : ''}</section>`
  const copy = (id, label) => `<button hidden type="button" class="copy-btn" data-copy="${id}">${icon('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/>')}<span aria-live="polite">${label}</span></button>`
  const email = (subject, body, text) => linkTo({ href:'mailto:' + contact + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body), text }, 'info-action')
  const photo = () => `<img class="feature-photo" src="${page.image}" alt="${esc(page.alt)}">`
  const index = (items, name) => `<nav class="chapter-index" aria-label="${name}">
    ${items.map(({id,title}) => `<a href="#${id}">${esc(title)}</a>`).join('')}</nav>`

  switch (slug) {
    case 'our-thinking':
      return `<div class="feature">
        ${intro(`<a class="info-link" href="#essay">${t('Read the essay', '阅读下文')} ${down}</a>`)}
        ${photo()}
      </div>
      <article class="essay" id="essay">
        ${detail(rows[0])}
        <figure class="quote">
          <div class="signal" aria-hidden="true">${Array.from({length: 80}, (_, i) =>
            `<i style="height:${Math.round(7 + 88 * Math.abs(Math.sin(i / 6) * Math.cos(i / 4) * Math.cos(i * 3.8)))}%"></i>`).join('')}</div>
          <blockquote>${t('“Start on the empty seats. Let the horn sound before we see the water.”', '“先拍空座椅。让汽笛声比海面先出现。”')}</blockquote>
          <figcaption>${t('A field note from A Day with Spur', '选自《与 Spur 的一天》中的语音笔记')}</figcaption>
        </figure>
        ${rows.slice(1).map(detail).join('')}
      </article>`

    case 'a-day-with-spur': {
      const shots = [
        ['00–04', t('Hold on the empty seats. Bring in the ferry horn at two seconds.', '镜头停在空座椅上。第二秒，汽笛声响起。')],
        ['04–09', t('Cut low to the deck. Follow the sunlight to the shoes.', '切到甲板低机位，跟着光线移到一双鞋上。')],
        ['09–12', t('Cut to black. Hold three seconds of silence.', '切黑，留三秒安静。')]
      ]
      return `<div class="feature day-hero">${intro(`<a href="#cut" class="info-link">${t('See the shot list', '查看分镜表')} ${down}</a>`)}
        <img class="feature-photo" src="/images/ferry.svg" alt="${t('A passenger ferry crosses a sunlit channel below a lighthouse', '晨光中，一艘渡轮驶过灯塔下的海峡')}">
      </div>
      <div class="story">
        <div class="time-track">${rows.map(([time, body], i) => `<section>
          <time>${time}</time><div><h2>${page.scenes[i]}</h2><p>${body}</p></div>
        </section>`).join('')}</div>
        <section id="cut" class="paper cut">
          <p class="kicker">${t('Shot list  /  12 seconds', '分镜表  /  12 秒')}</p>
          <div id="shots"><h2>${t('The Crossing', '渡海')}</h2>
            ${shots.map(([stamp, shot])=>`<p><b>${stamp}s</b> ${shot}</p>`).join('\n')}</div>
          ${copy('shots', t('Copy shot list', '复制分镜表'))}
        </section>
      </div>`
    }

    case 'building-spur':
      return `<div class="feature blueprint">
        <div>${intro()}
          <div class="parts" data-switch>${page.parts.map(([name, text], i) => `<section>
            <button type="button" aria-expanded="true" aria-controls="part-${i}"><b>0${i+1}</b>${name}</button>
            <p id="part-${i}">${text}</p>
          </section>`).join('')}</div>
        </div>
        <div class="product-study">
          <div class="study-ring">
            <img src="/photos/review-silver.webp" alt="${t('Spur Ring in silver, showing the button, microphone and indicator', '银色 Spur 戒指的按键、麦克风和指示灯')}">
            ${page.parts.map(([name], i) => `<button type="button" data-part="${i}" aria-label="${name}" aria-controls="part-${i}" hidden>${i+1}</button>`).join('')}
          </div>
        </div>
      </div>
      <section class="case-story">
        <img src="/images/dock.webp" loading="lazy" alt="${t('Ring inside the charging case', '收纳在充电盒里的戒指')}">
        <div><h2>${t('Between recordings', '录音间隙')}</h2>
        <p>${t('Drop the ring into its case to charge between takes. The case comes with both Silver and Rose Gold. Each finish supports up to eight hours of recording.', '两次录音之间，把戒指放回盒中即可充电。银色和玫瑰金两款都随附充电盒，最长可录音 8 小时。')}</p>
        ${linkTo(action)}</div>
      </section>`

    case 'careers':
      return `<div class="feature careers-hero">${intro()}${photo()}</div>
      <div class="columns careers-body">
        <div>${detail(rows[0])}
          <ul class="disciplines">${[t('Industrial design', '工业设计'),t('Embedded audio', '嵌入式音频'),t('Mobile & speech', '移动端与语音')].map(name=>`<li>${name}</li>`).join('')}</ul>
        </div>
        <section class="paper"><h2>${rows[1][0]}</h2><p>${rows[1][1]}</p>
          ${email('Working at Spur', t('I’m interested in…\n\nA project I made…\n\nMy part in it…\n\nPortfolio link…', '我感兴趣的方向…\n\n我做过的项目…\n\n我负责的部分…\n\n作品链接…'),rows[1][2].text)}
        </section>
      </div>`

    case 'press':
      return `<div class="press-head">${intro(`<div class="actions">${linkTo(action,'info-action')}<small>ZIP · 141 kB</small></div>`)}
        <div class="press-facts"><h2>${t('For publication', '供媒体使用')}</h2>
          <p id="blurb">${esc(rows[0][1])}</p>${copy('blurb', t('Copy product details', '复制产品信息'))}
        </div>
      </div>
      <section class="gallery">
        <h2>${t('Press images', '媒体图片')}</h2>
        <div>${page.gallery.map(([src, name]) => `<a href="${src}" download><div><img src="${src}" alt=""></div><span>${name} · WebP ${down}</span></a>`).join('')}</div>
      </section>
      <div class="press-contact">${detail(rows[1])}</div>`

    case 'contact':
      return `<div class="columns contact-layout">
        ${intro(`<div class="direct-email"><a href="mailto:${contact}" id="address">${contact}</a>
          ${copy('address', t('Copy address', '复制邮箱'))}</div>`)}
        <form class="editor" action="mailto:${contact}" method="post" enctype="text/plain" id="contact-form">
          <label for="topic">${t('What can we help with?', '你想咨询什么？')}</label>
          <select id="topic" name="subject">${topics.map(([title,subject,hint,id]) =>
            `<option value="${esc(subject)}" data-topic="${id}" data-hint="${esc(hint)}">${esc(title)}</option>`).join('')}</select>
          <label for="body">${t('Your message', '留言内容')}</label>
          <p id="topic-hint">${topics[0][2]}</p>
          <textarea id="body" name="body" aria-describedby="topic-hint" rows="6" maxlength="900" required></textarea>
          <div class="actions"><button type="submit" class="info-action">${t('Open email draft','打开邮件草稿')} ${arrow}</button>
            ${copy('body',t('Copy message', '复制留言'))}</div>
          <p role="status">${t('Nothing is sent until you press Send in your email app.', '请在邮件应用里点击发送，才会发出这封邮件。')}</p>
        </form>
      </div>`

    case 'downloads':
      return `<div class="columns download-layout">
        <div>${intro()}
          <section class="devices">
            <h2>${t('Companion app','配套应用')}</h2>
            <div data-switch>${page.devices.map(({name, body, link}, i) => `<section>
              <button type="button" aria-expanded="true" aria-controls="device-${i}">${name}</button>
              <div id="device-${i}"><p>${body}</p>${linkTo(link)}</div>
            </section>`).join('')}</div>
          </section>
        </div>
        <section class="guide">
          <a class="guide-cover" href="${page.guide.href}">
            <p class="guide-logo">spur.</p>
            <h2>${t('Quick-start guide', '快速入门指南')}</h2>
            <img src="/photos/review-rose-gold.webp" alt="">
            <p>${t('Setup, recording & sync', '设置、录音与同步')}<span>${t('EN','中文')}</span></p>
          </a>
          <div class="actions">${linkTo(page.guide,'info-action')}
            <a class="info-link" href="${page.guide.href}">${t('Read online','在线阅读')} ${arrow}</a></div>
        </section>
      </div>`

    case 'support':
      return `<div class="help-layout">
        <div>${intro(`<div class="actions">${linkTo(page.guide,'info-action')}${linkTo(action)}</div>`)}
          <img src="/photos/charging-case.webp" loading="lazy" class="support-photo" alt="${t('The included charging case', '随附的充电盒')}">
        </div>
        <div class="help-topics">${topics.map(({id,title,description,steps,link},i) =>
          `<details id="${id}"${i === 0 ? ' open' : ''}>
            <summary>${esc(title)}</summary><p>${esc(description)}</p>
            <ol>${steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>${linkTo(link)}
          </details>`).join('')}</div>
      </div>`

    case 'faqs':
      return `<div class="help-layout">
        <div class="faq-intro">
          ${intro()}
          <div id="faq-filter" hidden>
            <label>${icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}
              <input type="search" aria-label="${t('Search FAQs','搜索常见问题')}" placeholder="${t('Search questions and answers', '搜索问题和答案')}">
            </label>
            <div class="filters">
              <button type="button" data-filter="all" aria-pressed="true">${t('All', '全部')}</button>
              ${topics.map(({id,title})=>`<button type="button" data-filter="${id}" aria-pressed="false">${esc(title)}</button>`).join('')}
            </div>
            <p role="status"></p>
            <button class="info-link" type="button" id="clear-search" hidden>${t('Reset search', '重置搜索')}</button>
          </div>
        </div>
        <div id="answers">${topics.map(({id,title,questions})=>`<section id="${id}">
          <h2>${esc(title)}</h2>
          ${questions.map(([question,answer,link]) => `<details><summary>${esc(question)}</summary><p>${esc(answer)}</p>${link ? linkTo(link) : ''}</details>`).join('')}
        </section>`).join('')}
        <div class="no-match" hidden><h2>${t('No matching answers','没有找到相关解答')}</h2>
          <p>${t('Try a shorter search or ask us directly.', '请缩短关键词，或直接联系我们。')}</p>
          ${linkTo({href:base+'contact/',text:t('Contact us','联系我们')})}
        </div></div>
      </div>`

    case 'connectors': {
      const formats = [
        [t('Shot list','分镜表'), t('Turn this note into a timed shot list. For each shot, give the framing, action and sound. Keep the order of events. Flag any timing you had to estimate.', '请把这条笔记整理成带时间的分镜表。逐镜列出景别、动作和声音，保留事件顺序，并标明估算的时长。')],
        [t('Creative brief','创意简报'), t('Write a short creative brief from this note. Include the opening image, the central idea and the final beat. List open questions instead of inventing missing details.', '请根据这条笔记写一份创意简报，列出开场画面、核心想法和收尾。缺少的细节列为待确认问题。')],
        [t('Task list','任务清单'), t('Extract a production checklist from this note. Group tasks by preparation, filming and editing. Keep unknown owners and dates blank.', '请从这条笔记中提取制作清单，按准备、拍摄和剪辑分组。未知的负责人和日期留空。')]
      ]
      const example = t('A twelve-second ferry film. Open on empty seats. Hear a horn, then follow the morning light across the deck to a pair of shoes. Finish with three seconds of silence.', '一部十二秒的渡轮短片。空座椅开场。汽笛响起，镜头跟着甲板上的晨光移到一双鞋，最后留三秒安静。')
      return `<div class="columns connector-layout">
        <div>${intro()}<p class="local-note">${t('This example runs in your browser. It doesn’t connect to an account or send your note anywhere.', '示例在浏览器内运行，无需连接账号，也不会发送你的笔记。')}</p></div>
        <div class="editor" id="prompt-editor">
          <label for="note">${t('Transcript','转写文本')}</label>
          <textarea id="note" rows="4" maxlength="3000">${esc(example)}</textarea>
          <label for="format">${t('Turn it into','整理为')}</label>
          <select id="format">${formats.map(([name,value])=>`<option value="${esc(value)}">${name}</option>`).join('')}</select>
          <div class="prompt-output"><p id="prompt">${formats[0][1]}\n\n${example}</p>
          ${copy('prompt',t('Copy prompt','复制提示词'))}</div>
        </div>
      </div>
      <div class="three-up">${rows.map(detail).join('')}</div>`
    }

    case 'security': {
      const stages = [
        [icon('<ellipse cx="12" cy="12" rx="10" ry="7" transform="rotate(-40 12 12)"/><ellipse cx="12" cy="12" rx="7" ry="4.2" transform="rotate(-40 12 12)"/>'), t('Record','录音'), t('Capture audio on the ring.', '用戒指录下声音。')],
        [icon('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 19h2"/>'), t('Sync','同步'), t('Transfer over Bluetooth to your iPhone.', '通过蓝牙传输到 iPhone。')],
        [icon('<path d="M6 19a5 5 0 0 1-1-9.9A7 7 0 0 1 18.4 9 5 5 0 0 1 18 19z"/>'), t('Process if you choose','按需处理'), t('Request transcription or an AI summary.', '需要时再选择转写或 AI 摘要。')]
      ]
      return `${intro()}
      <ol class="data-path">${stages.map(([svg, name, body])=>`<li>${svg}<h2>${name}</h2><p>${body}</p></li>`).join('')}</ol>
      <div class="safety-notes">${rows.map(detail).join('')}</div>`
    }

    case 'cookies':
      return `<div class="columns cookie-layout">
        <div>${intro()}
          <aside class="url-sample"><p>${t('An example checkout address','结账地址示例')}</p>
            <code>hispurring.com/${t('', '<mark>zh/</mark>')}preorder/<wbr>?<mark>step=finish</mark></code>
            <p>${t('Here, “finish” opens the color selection step. The Chinese version starts with /zh/.','其中，“zh” 选择中文页面，“finish” 打开颜色选择步骤。')}</p>
          </aside>
        </div>
        <div class="ledger">${rows.map(detail).join('')}</div>
      </div>`

    case 'privacy':
    case 'terms': {
      const headings = []
      const article = page.article.replace(/<section>\s*<h2>(.*?)<\/h2>/g, (match, heading) => {
        const id = 'section-' + (headings.length + 1)
        headings.push({id,title:heading.replace(/^\d+\.\s*/, '')})
        return match.replace('<section>', `<section id="${id}">`)
      })
      if (!headings.length) throw new Error('No policy sections found for ' + slug)
      return `<div class="policy">
        <aside><details open><summary>${t('On this page','本页目录')}</summary>
          ${index(headings,t('On this page','本页目录'))}</details>
          <button type="button" hidden class="copy-btn" data-print>${icon('<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z"/>')} ${t('Print / Save PDF', '打印或保存 PDF')}</button>
        </aside>
        <article>${article}</article>
      </div>`
    }

    default: throw new Error('No layout for ' + slug)
  }
}
