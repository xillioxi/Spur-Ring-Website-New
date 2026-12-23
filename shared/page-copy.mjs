import { helpFor } from './help-copy.mjs'

// Only link to published destinations. Store URLs and social accounts go here once verified.
export const contact = 'leosun7766@163.com'
export const appStore = ''
export const profiles = { Instagram: '', X: '', YouTube: '', LinkedIn: '', Discord: '' }

export function pagesFor(zh, prices) {
  const t = (en, cn) => zh ? cn : en
  const base = zh ? '/zh/' : '/'
  const email = topic => 'mailto:' + contact + '?subject=' + encodeURIComponent(topic)
  const link = (path, en, cn) => ({ href: base + path + '/', text: t(en, cn) })
  const write = (topic, en, cn) => ({ href: email(topic), text: t(en, cn) })
  const file = (href, en, cn) => ({ href, text: t(en, cn), download: true })
  const guide = file('/guides/spur-quick-start-' + (zh ? 'zh' : 'en') + '.pdf', 'Download guide · PDF', '下载指南 · PDF')
  const shop = link('preorder', 'Shop Spur Ring', '选购 Spur 戒指')
  const help = write('Spur Ring support', 'Email support', '联系支持团队')
  const privacy = link('privacy', 'Read the Privacy Policy', '阅读隐私政策')
  const helpPages = helpFor(zh, prices)

  return {
    'our-thinking': {
      title: t('Our Thinking', '我们的理念'),
      lead: t('How much of an idea do you lose in the time it takes to unlock your phone?', '从念头闪现到解锁手机，有多少灵感已经溜走了？'),
      image: '/images/wear.webp', alt: t('A silver ring worn on the index finger', '戴在食指上的银色戒指'),
      rows: [
        [t('Keep the first words', '先留住第一句话'),
         t('The first line of a film rarely arrives at a desk. It might come halfway through a walk, still tangled up with the sound of a passing train. Say it while you can hear it. The timing in your voice might be the part you want to keep.', '一部短片的开场白，可能是在散步途中，伴着列车驶过的声音突然冒出来的。趁它还清晰，先说出来。等你回听时，最想保留的也许正是那一刻的语气和停顿。')],
        [t('Leave room for the second draft', '把整理留给下一步'),
         t('An unfinished thought deserves a place of its own. Record it on your ring, then listen again on your phone. When you want something to edit, turn the recording into a transcript.', '没想完整的片段也值得留下。用戒指录下来，回到手机上再听一遍。准备动笔时，再把录音转成文字。')],
        [t('Keep the decision yours', '下一步，由你决定'),
         t('One note might become a script. Another might stay private forever. We want the choice of what to process, keep or share to stay with the person who had the idea.', '有的语音会变成脚本，有的只想留给自己。哪些需要处理、保留或分享，应该由产生这个念头的人决定。'),
         link('a-day-with-spur', 'Spend a day with Spur', '看看使用 Spur 的一天')]
      ]
    },
    press: {
      title: t('Press', '媒体中心'),
      lead: t('Spur Ring is a wearable voice recorder. Press the button to capture an idea, then sync the recording to your phone for playback or transcription.', 'Spur 智能戒指是一款可穿戴的录音设备。按下按键即可记录灵感，随后将录音同步至手机，回听或转写。'),
      action: file('/press/spur-press-kit.zip', 'Download press kit', '下载媒体资料包'),
      gallery: [
        ['/photos/review-rose-gold.webp', t('Rose Gold', '玫瑰金')],
        ['/photos/review-silver.webp', t('Silver', '银色')],
        ['/images/dock.webp', t('Ring and charging case', '戒指与充电盒')]
      ],
      rows: [
        [t('Product details', '产品信息'), t('Spur Ring comes in Rose Gold and Silver. Both finishes include a charging case. The ring supports up to eight hours of recording.', 'Spur 智能戒指提供玫瑰金和银色两种配色，均随附充电盒。最长可录音 8 小时。'), shop],
        [t('Interviews and image requests', '采访与图片需求'), t('For an interview, additional product images or a fact check, send us your publication, topic and deadline. Please credit product images to Spur.', '如需安排采访、索取其他产品图片或核实资料，请提供媒体名称、选题和截稿时间。产品图片请注明来源为 Spur。'), write('Spur press enquiry', contact, contact)]
      ]
    },
    careers: {
      title: t('Careers', '加入我们'),
      lead: t('We’re interested in people who notice the small details between pressing a button and hearing an idea back.', '从按下录音键到再次听见自己的想法，中间有很多值得打磨的细节。我们想认识在意这些细节的人。'),
      image: '/images/studio.webp', alt: t('Sunlight across an empty meeting room', '阳光洒在工作室的长桌上'),
      rows: [
        [t('What we work on', '我们关注的方向'), t('How should a button feel when you find it by touch? How do you know a recording has synced safely? Our work brings together industrial design, embedded audio, mobile software and speech tools.', '凭触感找到按键时，它应该给你什么反馈？怎样让人一眼确认录音已同步？这些问题把工业设计、嵌入式音频、移动应用和语音工具连接在一起。')],
        [t('Introduce yourself', '介绍一下自己'), t('There are no open roles listed here right now. You can still send a short introduction, a link to something you made and a note about the part you worked on.', '目前此页面没有公开职位。欢迎发来简短的自我介绍、作品链接，以及你在其中负责的部分。'), write('Working at Spur', 'Send an introduction', '发送自我介绍')]
      ]
    },
    contact: {
      title: t('Contact Us', '联系我们'),
      lead: t('Choose a topic and write a note. You’ll review it in your email app before sending.', '选择主题，写下留言。你可以在邮件应用里预览并发送。'),
      topics: [
        [t('Product support', '产品支持'), 'Spur Ring support', t('What happened? Include your phone model and app version. Leave out private recordings.', '请描述问题，附上手机型号和应用版本。无需提供私人录音。'), 'product'],
        [t('Orders & payments', '订单与付款'), 'Spur order enquiry', t('Include the order reference if you have one. Leave out card numbers and verification codes.', '如有订单编号，请一并提供。请勿填写卡号或验证码。'), 'orders'],
        [t('Press & partnerships', '媒体与合作'), 'Spur media and partnerships', t('What are you working on? Include your publication or company and your deadline.', '请简要介绍项目、媒体或公司名称，以及截稿日期。'), 'media'],
        [t('Privacy & unsubscribing', '隐私与退订'), 'Privacy Request', t('To unsubscribe, send from the email you registered with. For other requests, describe the data involved.', '退订时请使用登记邮箱发送。如有其他请求，请说明涉及的数据。'), 'privacy'],
        [t('General enquiries', '其他咨询'), 'Spur enquiry', t('What would you like to know about Spur?', '你想了解 Spur 的哪些信息？'), 'general']
      ]
    },
    'a-day-with-spur': {
      title: t('A Day with Spur', '与 Spur 的一天'),
      lead: t('A ferry horn, a patch of light and a pair of shoes. Follow one filmmaker’s notes from the morning crossing to a twelve-second cut.', '一声汽笛、一束晨光和一双鞋。跟着一位创作者的语音笔记，看看清晨的渡轮之旅如何剪成十二秒的短片。'),
      scenes: [t('On the pier', '在码头'), t('On board', '在船上'), t('Back at the desk', '回到桌前'), t('In the edit', '剪辑时')],
      rows: [
        ['07:40', t('On the way to the pier, the opening line comes to you. Press the ring and say, “Start on the empty seats. Let the horn sound before we see the water.”', '去码头的路上，你突然想到开场。按下戒指录音键，说：“先拍空座椅。让汽笛声比海面先出现。”')],
        ['10:15', t('You spot a strip of morning light moving across the cabin floor. Record a second note while the framing is still clear. “Stay low. Follow the light until it reaches a pair of shoes.”', '一道晨光划过船舱地板。趁构图还清晰，你又记了一句：“机位放低。跟着光走，直到它落在一双鞋上。”')],
        ['14:30', t('Back at your desk, sync the recordings over Bluetooth. Listen to the first take, then choose the two clips you want to transcribe. Put both lines beside the footage.', '回到桌前，通过蓝牙同步录音。先回听第一条，再选择需要转写的两个片段。把这两句文字放到素材旁边。')],
        ['18:05', t('The rough cut is ready. The empty seats stay. The shot of the shoes becomes the ending. Record one last reminder for tomorrow’s edit. “Leave three seconds of silence after the cut.”', '粗剪完成。空座椅留在片头，鞋子的镜头成了结尾。给明天的自己留一句：“切黑后，留三秒安静。”'), shop]
      ]
    },
    'building-spur': {
      title: t('Building Spur', '打造 Spur'),
      lead: t('To record an idea without looking down, you need to find the button by touch. That’s where the design starts.', '不用低头就能录下灵感，关键在于凭触感找到按键。我们的设计从这里开始。'),
      parts: [
        [t('Button', '按键'), t('The round button sits just above the band. Find it with your thumb and press to start a voice note.', '圆形按键略高于戒指表面。用拇指找到它，按下即可开始录音。')],
        [t('Microphone', '麦克风'), t('The tiny openings face outward. Bring the ring toward your mouth and keep your thumb clear of the grille as you speak.', '麦克风的小孔朝外。把戒指靠近嘴边，说话时注意不要让拇指挡住收音孔。')],
        [t('Indicator', '指示灯'), t('A narrow strip of light follows the curve of the band. It gives you a place to check the ring’s status at a glance.', '细长的指示灯沿着戒圈的弧度延伸，抬手一看就能了解戒指状态。')]
      ],
      action: shop
    },
    downloads: {
      title: t('Downloads', '下载中心'),
      lead: t('Keep the setup guide on your phone. Choose your device below for help getting the app.', '把快速入门指南保存到手机。选择你的设备，了解如何获取应用。'),
      guide,
      devices: [
        ['iPhone', 'iOS', t('Sync over Bluetooth, play back a note and choose which recordings to transcribe. Include your iPhone model and iOS version when asking for access.', '通过蓝牙同步、回听录音，选择要转写的片段。申请应用时，请附上你的 iPhone 型号和 iOS 版本。')],
        ['Android', 'Android', t('Tell us your phone model and Android version so we can check compatibility and how to install the app.', '请告诉我们手机型号和安卓版本，以便确认兼容性和安装方式。')],
        ['Windows', 'Windows', t('Include your Windows version and whether your PC has Bluetooth so we can advise you on desktop support.', '请提供 Windows 版本以及电脑是否支持蓝牙，方便我们确认桌面端支持情况。')],
        ['Mac', 'macOS', t('Include your macOS version and whether your Mac uses Apple silicon or Intel. You can find both in About This Mac.', '请在“关于本机”中查看 macOS 版本和芯片类型（Apple 芯片或英特尔），并在邮件里告诉我们。')]
      ].map(([name, os, body], i) => ({
        name, body, link: i === 0 && appStore
          ? { href: appStore, text: t('View on the App Store', '在 App Store 中查看') }
          : write('Spur for ' + os + ' — ' + (i ? 'compatibility' : 'app access'), i ? 'Check compatibility' : 'Request app access', i ? '咨询兼容性' : '申请获取应用')
      }))
    },
    support: {
      title: t('Support Hub', '支持中心'),
      lead: t('Choose the step you’re on. We’ll walk you through it, from the first connection to finding a missing recording.', '选出遇到问题的环节。从第一次连接到查找录音，一步步排查。'),
      action: help, guide, topics: helpPages.support
    },
    connectors: {
      title: t('Connectors & MCP', '连接器与 MCP'),
      lead: t('Try turning a voice note into a prompt. Copy it into your preferred assistant, then decide what it can use.', '试着把语音笔记整理成提示词，复制到常用的 AI 助手中，再决定允许它使用哪些工具。'),
      rows: [
        [t('What works today', '从录音开始'), t('Record a thought on the ring and sync it to the companion app. When transcription is available, you can review the text and share the part you choose with an assistant.', '用戒指录下想法，再同步到配套应用。使用转写功能后，你可以核对文字，选择需要的部分交给助手。')],
        [t('What MCP means', '什么是 MCP'), t('Model Context Protocol (MCP) is an open standard for connecting AI applications to tools and data. For example, an assistant with an authorized calendar connection could check for a free hour.', '模型上下文协议（MCP）是一项开放标准，用于将 AI 应用与工具和数据连接起来。例如，在获得日历授权后，助手可以查找一小时的空闲时间。'),
         { href: 'https://modelcontextprotocol.io/docs/getting-started/intro', text: t('Read the MCP introduction', '阅读 MCP 官方介绍') }],
        [t('What we’re exploring', '正在探索的方向'), t('Imagine recording “Turn this idea into a brief” and reviewing a draft in your workspace. The agent connections shown on our homepage illustrate this direction. You don’t need an MCP connection to try the example here.', '设想一下，录下“把这个想法整理成简报”，然后回到工作区审阅草稿。首页展示的智能体连接体现了这一方向。试用本页示例无需连接 MCP 服务。'), write('Spur connector request', 'Suggest a connector', '建议接入工具')]
      ]
    },
    security: {
      title: t('Security', '数据安全'),
      lead: t('Where your recordings go, what you control and how to report a concern.', '了解录音的存储位置、你可以做出的选择，以及如何反馈安全问题。'),
      rows: [
        [t('On your iPhone', '在 iPhone 上'), t('The iPhone app uses Bluetooth to sync recordings. Synced audio stays on your phone by default, and playback works locally.', 'iPhone 应用通过蓝牙同步录音。同步后的音频默认保存在手机上，回听在本地完成。')],
        [t('When you choose AI processing', '选择 AI 处理时'), t('Requesting a transcript or other AI processing can send audio or text to Spur’s services and third-party providers. The privacy policy explains processing regions, retention and deletion.', '申请转写或使用其他 AI 处理功能时，音频或文字可能会发送至 Spur 的服务及第三方服务商。隐私政策介绍了处理地区、保留时间和删除方式。'), privacy],
        [t('Your data choices', '你的数据选择'), t('To request deletion of server data, tell us which upload or support exchange you mean. Include the approximate date and use the subject “Privacy Request”.', '如需申请删除服务器上的数据，请说明对应的上传记录或支持沟通内容及大致日期，并以“Privacy Request”为邮件主题。'), write('Privacy Request', 'Request deletion', '申请删除')],
        [t('Report a security concern', '反馈安全问题'), t('Tell us which product and version you used, what happened and when. Omit passwords, payment details and private recordings.', '请告知产品名称、版本、问题描述和发生时间。请勿发送密码、支付信息或私人录音。'), write('Spur security report', 'Contact Spur privately', '私下联系 Spur')]
      ]
    },
    faqs: {
      title: t('FAQs', '常见问题'),
      lead: t('Find an answer about your order, your ring or the companion app.', '查找有关订单、戒指和配套应用的解答。'),
      topics: helpPages.faqs
    },
    cookies: {
      title: t('Cookies', 'Cookie 说明'),
      lead: t('How the Spur website keeps track of your selections and what changes when you continue to payment.', '了解 Spur 网站如何保留你的选择，以及前往付款时会发生什么。'),
      rows: [
        [t('Language and ring selections', '语言与戒指选项'), t('The address of the page sets its language. When you switch languages or return from checkout, the link can carry your finish, checkout step, care request and payment selection. Our storefront does not need a preference cookie for these choices.', '页面地址决定显示语言。切换语言或从结账页面返回时，链接可以携带配色、结账步骤、延保咨询和支付选项。商城无需使用偏好 Cookie 来保存这些选择。')],
        [t('Payment with Stripe', '通过 Stripe 付款'), t('When you continue to Stripe’s hosted checkout, Stripe may use cookies and similar technologies to provide its services. Stripe describes these uses and available settings in its cookie policy.', '进入由 Stripe 托管的结账页面后，Stripe 可能使用 Cookie 和类似技术来提供服务。请查阅其 Cookie 政策了解用途和可用设置。'),
         { href: 'https://stripe.com/legal/cookies-policy', text: t('Stripe’s cookie policy', 'Stripe Cookie 政策') }],
        [t('Your choices', '你的选择'), t('Use your browser’s site settings to review or remove saved cookies. Restricting cookies may affect payment features. For information about recordings and the companion app, see the Spur privacy policy.', '你可以通过浏览器的网站设置查看或删除已保存的 Cookie。限制 Cookie 可能影响支付功能。如需了解录音和配套应用的数据处理方式，请查阅 Spur 隐私政策。'), privacy]
      ]
    }
  }
}
