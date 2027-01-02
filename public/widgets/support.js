// Keep the original link usable until the shared dialog can actually open.
;(() => {
  if (!window.HTMLDialogElement?.prototype.showModal || document.querySelector('sidebrew-support')) return

  const copy = {
    ko: [
      '제작자에게 커피 사주기', '닫기', '새 탭에서 열기',
      '이 프로젝트는 개인이 무료로 운영하고 있습니다.',
      '즐거우셨다면 작은 후원을 부탁드립니다.',
      '지속적인 서버 유지와 운영에 큰 도움이 됩니다.'
    ],
    en: [
      'Buy me a coffee', 'Close', 'Open in a new tab',
      'I run this project independently and keep it free for everyone.',
      'If you enjoyed it, please consider a small donation.',
      'Your support helps keep the server running.'
    ],
    'zh-Hans': [
      '请作者喝杯咖啡', '关闭', '在新标签页中打开',
      '本项目由个人运营，免费提供给大家使用。',
      '如果您喜欢这个项目，欢迎小额赞助。',
      '您的支持将有助于服务器的长期维护和运营。'
    ],
    'zh-Hant': [
      '請作者喝杯咖啡', '關閉', '在新分頁開啟',
      '本專案由個人營運，免費提供給大家使用。',
      '如果您喜歡這個專案，歡迎小額贊助。',
      '您的支持對伺服器的長期維護與營運有很大幫助。'
    ],
    ja: [
      '作者にコーヒーをおごる', '閉じる', '新しいタブで開く',
      'このプロジェクトは個人で運営し、無料で公開しています。',
      'お楽しみいただけましたら、少額でもご支援いただけると幸いです。',
      'サーバーの維持・運営を続けるうえで大きな助けになります。'
    ],
    ru: [
      'Угостить автора кофе', 'Закрыть', 'Открыть в новой вкладке',
      'Я веду этот проект самостоятельно. Он бесплатен для всех.',
      'Если вам понравилось, поддержите проект небольшой суммой.',
      'Это поможет оплачивать работу и обслуживание сервера.'
    ],
    th: [
      'เลี้ยงกาแฟผู้สร้าง', 'ปิด', 'เปิดในแท็บใหม่',
      'โปรเจกต์นี้ดูแลโดยคนคนเดียวและเปิดให้ใช้งานฟรี',
      'หากคุณชื่นชอบ ขอเชิญร่วมสนับสนุนเล็ก ๆ น้อย ๆ',
      'ทุกการสนับสนุนช่วยให้ดูแลและเปิดเซิร์ฟเวอร์ต่อไปได้'
    ],
    pt: [
      'Pague um café para mim', 'Fechar', 'Abrir em uma nova aba',
      'Mantenho este projeto por conta própria e ofereço acesso gratuito a todos.',
      'Se gostou, considere fazer uma pequena doação.',
      'Seu apoio ajuda a cobrir os custos de manutenção e operação do servidor.'
    ]
  }

  function language(tag) {
    try {
      const {language, script, region} = new Intl.Locale(tag.replaceAll('_', '-'))
      if (language === 'zh') {
        return script === 'Hant' || (!script && ['TW', 'HK', 'MO'].includes(region)) ? 'zh-Hant' : 'zh-Hans'
      }
      if (Object.hasOwn(copy, language)) return language
    } catch { /* Unknown locale. */ }
    return 'en'
  }

  const host = document.createElement('sidebrew-support')
  const root = host.attachShadow({mode: 'open'})
  root.innerHTML = `
    <style>
      :host { display:contents }
      dialog {
        box-sizing:border-box; width:min(92%,410px); max-width:none; max-height:90vh;
        margin:auto; padding:24px; border:0; border-radius:20px; background:white;
        box-shadow:0 24px 96px #29156429; color:#252537; color-scheme:light;
        font:16px/1.6 system-ui,sans-serif; letter-spacing:-.02em; text-align:start;
        word-break:normal; overflow-wrap:anywhere; overscroll-behavior:contain;
      }
      dialog::backdrop { background:#1a163f66 }
      header { display:flex; align-items:center; gap:8px; justify-content:space-between }
      h2 { margin:0; font-size:20px; line-height:1.35; letter-spacing:-.025em }
      button { flex:none; width:40px; height:40px; border:0; color:inherit; background:none;
               display:grid; place-items:center; cursor:pointer; border-radius:10px }
      button:hover { background:#f3f2fa }
      p { color:#615f77; margin:4px 0 20px; white-space:pre-line; text-wrap:pretty }
      dialog:lang(ko) p { word-break:keep-all; text-wrap:balance }
      a { display:flex; align-items:center; justify-content:center; gap:8px; min-height:48px;
          border-radius:12px; background:#ffdd00; color:#302513; font:bold 18px/1.4 system-ui,sans-serif;
          letter-spacing:-.025em; text-decoration:none }
      a:hover { text-decoration:underline; text-underline-offset:3px }
      :focus-visible { outline:2px solid #5943c9; outline-offset:2px }
      @media(max-width:440px) { dialog { padding:16px; font-size:15px } h2 { font-size:18px } }
      @media(max-width:360px) { dialog { font-size:14px } }
    </style>
    <dialog aria-labelledby="title" aria-describedby="info" closedby="any">
      <header>
        <h2><span aria-hidden="true">☕</span> <span id="title"></span></h2>
        <button type="button" autofocus>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <p id="info"></p>
      <a href="https://buymeacoffee.com/sidebrew" target="_blank" rel="noopener noreferrer">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">
          <path d="M5 7.5h14l-1.8 13a1.5 1.5 0 0 1-1.5 1.2H8.3a1.5 1.5 0 0 1-1.5-1.2zM4 7.5V5.8l1.6-1.2.7-2.2h11.4l.7 2.2L20 5.8v1.7zM5.6 4.6h12.8"/>
          <path d="M12 18c-1-.9-3.5-2.6-3.5-4.5A1.9 1.9 0 0 1 12 12.4a1.9 1.9 0 0 1 3.5 1.1C15.5 15.4 13 17.1 12 18Z" fill="currentColor" stroke="none"/>
        </svg>
        Buy Me a Coffee
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>
      </a>
    </dialog>`
  document.body.append(host)
  const dialog = root.querySelector('dialog')
  const close = root.querySelector('button')
  close.onclick = () => dialog.close()
  dialog.addEventListener('keydown', event => event.stopPropagation())
  window.addEventListener('pagehide', () => dialog.close())

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest?.('a[data-sidebrew-support]')
    if (!link) return
    dialog.lang = language(link.closest('[lang]')?.lang || navigator.language)
    const [title, dismiss, newTab, ...lines] = copy[dialog.lang]
    root.getElementById('title').textContent = title
    root.getElementById('info').textContent = lines.join('\n')
    close.setAttribute('aria-label', dismiss)
    root.querySelector('a').title = newTab
    dialog.showModal()
    event.preventDefault()
  })
})()
