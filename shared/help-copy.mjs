export function helpFor(zh, prices) {
  const t = (en, cn) => zh ? cn : en
  const page = (path, en, cn) => ({ href: (zh ? '/zh/' : '/') + path + '/', text: t(en, cn) })
  const downloads = page('downloads', 'Get the app and guide', '获取应用与指南')
  const support = page('support', 'Open the Support Hub', '前往支持中心')
  const contact = page('contact', 'Contact support', '联系支持团队')
  const orderHelp = page('contact', 'Ask about an order', '咨询订单')
  orderHelp.href += '?topic=orders'
  const cny = prices.cny.toLocaleString(zh ? 'zh-CN' : 'en-US')
  const usd = prices.usd.toLocaleString(zh ? 'zh-CN' : 'en-US')

  return {
    faqs: [
      {
        id: 'ring',
        title: t('The ring', '戒指与配件'),
        questions: [
          [
            t('What comes in the box?', '包装里有哪些物品？'),
            t('Your Spur Ring in Rose Gold or Silver and a charging case. The case is included in the price of either finish.', '一枚 Spur 智能戒指和一个便携充电盒。玫瑰金、银色两款都随附充电盒，无需另购。'),
            page('preorder', 'Compare finishes', '对比两款颜色')
          ],
          [
            t('Can I record without my phone?', '手机不在身边也能录音吗？'),
            t('Yes. Press the ring, speak and finish the recording. When your phone is nearby again, open Spur to sync the recording over Bluetooth.', '可以。轻按戒指，说出想法，说完后结束录音。等手机回到身边，再打开 Spur 通过蓝牙同步录音。')
          ],
          [
            t('How long can I record?', '戒指可以录音多久？'),
            t('Spur Ring supports up to 8 hours of recording. Put the ring back in its case to recharge between sessions.', 'Spur 戒指最长可录音 8 小时。不用时，把戒指放回充电盒即可充电。')
          ],
          [
            t('What is the water and dust resistance rating?', '戒指的防尘防水等级是多少？'),
            t('Spur Ring has an IP65 rating for water and dust resistance. If you have a specific activity in mind, ask us about it before wearing the ring.', 'Spur 戒指的防尘防水等级为 IP65。如果你想确认某项活动是否适合佩戴戒指，欢迎先联系我们。'),
            contact
          ]
        ]
      },
      {
        id: 'app',
        title: t('App and sync', '应用与同步'),
        questions: [
          [
            t('How do I get the Spur app?', '在哪里获取 Spur 应用？'),
            t('Use Downloads to request the iPhone installation link. For Android, Windows or Mac, send us your device model and operating system version so we can check compatibility.', '前往下载中心申请 iPhone 版安装链接。如果使用安卓、Windows 或 Mac，请提供设备型号和系统版本，方便我们确认兼容性。'),
            downloads
          ],
          [
            t('Do I need an account?', '使用应用需要注册吗？'),
            t('You can use Spur on iPhone as a guest. Allow Bluetooth access so the app can find your ring and sync recordings.', '你可以在 iPhone 上以访客身份使用 Spur，无需注册。请允许应用使用蓝牙，以便查找戒指和同步录音。')
          ],
          [
            t('Why can’t I see my ring in the app?', '为什么应用里找不到戒指？'),
            t('Check that your phone has Bluetooth turned on and Spur has permission to use it. If another phone or computer is connected to the ring, disconnect it there and scan again in Spur.', '先确认手机蓝牙已打开，Spur 也已获得蓝牙权限。如果戒指正连着另一台手机或电脑，请先在那台设备上断开连接，再回到 Spur 重新搜索。'),
            support
          ],
          [
            t('How do I turn a recording into text?', '怎样把录音转成文字？'),
            t('Sync the recording and play it to check the audio. To get a transcript, connect to the internet and choose transcription for that clip. This sends the audio for cloud processing.', '先同步并回听录音，确认声音正常。需要文字时，请联网并选择转写这段录音。转写会将音频发送到云端处理。'),
            page('security', 'How Spur handles recordings', '了解录音如何处理')
          ]
        ]
      },
      {
        id: 'privacy',
        title: t('Privacy', '录音与隐私'),
        questions: [
          [
            t('Does syncing upload my recordings?', '同步时录音会上传到云端吗？'),
            t('Bluetooth sync saves recordings on your iPhone by default. You can listen locally. Choosing transcription, summaries or other AI features may send audio and related data to Spur’s cloud services and their providers.', '通过蓝牙同步的录音默认保存在 iPhone 上，可直接在本机回听。选择转写、生成摘要或其他 AI 功能时，音频和相关数据可能会发送至 Spur 云服务及其服务商。'),
            page('privacy', 'Read the Privacy Policy', '阅读隐私政策')
          ],
          [
            t('What happens if I uninstall Spur?', '卸载 Spur 会影响已保存的录音吗？'),
            t('Uninstalling the iPhone app removes its local files, including saved recordings and transcripts. If a recording is missing, keep the app installed while you check the sync.', '卸载 iPhone 应用会移除其本地文件，包括已保存的录音和转写文本。如果找不到某段录音，排查同步问题期间请保留应用。'),
            support
          ],
          [
            t('How do I request deletion of an upload?', '如何申请删除已上传的数据？'),
            t('Email us with the subject “Privacy Request”. Describe the upload or support conversation and give its approximate date so we can identify it. You can leave out the recording itself.', '请发送主题为“Privacy Request”的邮件，说明要删除的是哪次上传或哪段客服沟通记录，并提供大致日期，方便我们查找。无需附上录音。'),
            page('security', 'Request data deletion', '申请删除数据')
          ]
        ]
      },
      {
        id: 'orders',
        title: t('Orders and payments', '订单与付款'),
        questions: [
          [
            t('How much does the ring cost?', '戒指的价格是多少？'),
            t('Both finishes cost US$' + usd + ' by card or Alipay. With WeChat Pay, the price is ¥' + cny + ' CNY. Check the currency beside the subtotal before you pay.', '两款颜色价格相同。使用银行卡或支付宝支付时，价格为 ' + usd + ' 美元。使用微信支付时，价格为人民币 ' + cny + ' 元。付款前请核对小计旁的币种。'),
            page('preorder', 'View pre-order options', '查看预订选项')
          ],
          [
            t('How do I pay with WeChat Pay?', '怎样使用微信支付？'),
            t('Select WeChat Pay at the Review step. The English site opens the Chinese checkout with your finish selected. Check the amount in CNY and continue to Stripe.', '在“确认”步骤选择“微信支付”。如果从英文页面进入，网站会切换至中文结账页面，并保留所选颜色。核对人民币金额后，前往 Stripe 付款。')
          ],
          [
            t('Does selecting extended care change my total?', '选择延保服务会增加本次付款金额吗？'),
            t('No. Selecting extended care tells us you’d like pricing for five years of coverage. We’ll confirm the cost separately. Your pre-order total excludes extended care.', '不会。勾选延保服务表示你想咨询 5 年保障计划的价格。我们会另行确认费用，本次预订金额不含延保费用。')
          ],
          [
            t('Where can I find my payment confirmation?', '在哪里查看付款确认信息？'),
            t('Check the inbox for the email address you entered at checkout. If you can’t find the confirmation, contact us with that address and your order reference if you have one.', '请查看结账时填写的邮箱。如果找不到付款确认邮件，请联系我们并提供该邮箱地址。如有订单编号，也请一并附上。'),
            orderHelp
          ]
        ]
      }
    ],
    support: [
      {
        id: 'setup',
        title: t('Make your first recording', '录下第一条语音'),
        description: t('Try a short note you can recognize when you play it back.', '先录一句容易辨认的话，方便回听确认。'),
        steps: [
          t('Charge the ring in its case. Turn on Bluetooth and hold the ring near your iPhone.', '先用充电盒给戒指充电。打开 iPhone 蓝牙，把戒指放在手机旁。'),
          t('Open Spur, allow Bluetooth access and select your ring to pair it.', '打开 Spur，允许应用使用蓝牙，然后选择你的戒指完成配对。'),
          t('Press the ring and say a few words. Finish the recording, then open Spur to sync and listen.', '轻按戒指，说几句话。结束录音后，打开 Spur 同步并回听。')
        ],
        link: downloads
      },
      {
        id: 'bluetooth',
        title: t('Ring missing or disconnected', '找不到戒指或无法连接'),
        description: t('You can check the connection while keeping your existing pairing.', '排查连接问题时，请保留现有配对。'),
        steps: [
          t('Check the ring has charge and keep it close to your phone.', '确认戒指有电，并让它靠近手机。'),
          t('Make sure Bluetooth is on and Spur has permission to use it.', '检查手机蓝牙是否已开启，再确认 Spur 有权使用蓝牙。'),
          t('If another device is connected, disconnect the ring on that device. Scan again in Spur and select your ring.', '如果戒指已连接其他设备，请先在那台设备上断开连接。回到 Spur 重新搜索，选择你的戒指。')
        ],
        link: contact
      },
      {
        id: 'sync',
        title: t('Find a missing recording', '找不到刚录好的音频'),
        description: t('Keep the app installed and avoid resetting the ring while you look for the file.', '查找录音期间，请勿卸载应用或重置戒指。'),
        steps: [
          t('Check that you finished the recording. Bring the ring close to your phone and confirm it’s connected in Spur.', '确认已经结束录音。把戒指靠近手机，在 Spur 中查看连接状态。'),
          t('Check that your phone has free storage. Keep Spur open and the ring nearby until the transfer finishes.', '确认手机有剩余存储空间。传输完成前，保持 Spur 打开，并让戒指靠近手机。'),
          t('If the recording is still missing, tell us when you recorded it, which phone and app version you use and what Spur displayed.', '如果仍找不到录音，请告诉我们录音时间、手机型号、应用版本和 Spur 显示的提示。')
        ],
        link: contact
      },
      {
        id: 'transcription',
        title: t('Get a missing transcript', '有录音却没有文字'),
        description: t('Sync brings the audio to your phone. You choose when to transcribe it.', '同步会把录音传到手机。何时转成文字，由你决定。'),
        steps: [
          t('Play the clip in Spur to confirm it synced and you can hear the words.', '在 Spur 中回听，确认录音已同步，且能听清说话声。'),
          t('If you want a transcript, connect to the internet and choose transcription for that clip. Spur sends the audio to the cloud for processing.', '如果需要文字，请联网并选择转写这段录音。Spur 会将音频发送到云端处理。'),
          t('If the option is missing or you see an error, tell us your app version and the exact message. Leave out private audio.', '如果没有转写选项或出现错误，请提供应用版本和完整提示。无需发送私人录音。')
        ],
        link: contact
      },
      {
        id: 'orders',
        title: t('Check a payment or order', '核对付款或订单'),
        description: t('The next step depends on whether you’ve already paid.', '请根据付款进度选择对应的处理方式。'),
        steps: [
          t('Before paying, review your finish and subtotal. Card and Alipay use USD. WeChat Pay uses CNY on the Chinese checkout.', '付款前，核对颜色和小计。银行卡和支付宝按美元结算，中文结账页面的微信支付按人民币结算。'),
          t('If Alipay or WeChat Pay won’t open, try again or select “Card or other methods”. Check the currency again if you switch methods.', '如果无法打开支付宝或微信支付，请重试或选择“银行卡或其他方式”。更换支付方式后，请再次核对币种。'),
          t('Already paid? Check your email for confirmation. For help, share your checkout email and order reference if available. Keep card details and verification codes private.', '如果已经付款，请查收确认邮件。咨询时请提供结账邮箱，如有订单编号也请一并附上。请勿发送银行卡信息或验证码。')
        ],
        link: orderHelp
      }
    ]
  }
}
