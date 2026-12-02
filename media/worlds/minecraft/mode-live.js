/*
 * Background of a chosen Minecraft mode (owner 20.11.2026): /minecraft/<mode> shows that mode's own picture instead of the world's cave,
 * full screen and fixed while the page scrolls over it. Wide screens (PC, laptop, tablet) get the 16:9 picture, phones in portrait
 * (under 768 px) the owner's 9:16 one. Pictures only, no video and no switch (owner 20.11).
 * Draws a layer inside .l2a .scene: above the scene picture (::before, hidden while active), under the page.
 * Sets html[data-mode-bg] so cave-live.js stays idle here. Not part of the JavaScript bundle; change the ?v= in index.html with this file.
 * Files: public/media/worlds/minecraft/mode-<mode>-owner-v3-{400,800,1600,2560}.webp and -p{720,1080}.webp.
 */
(() => {
  const MODES = ['survival', 'anarchy', 'skyblock', 'bedwars', 'prison', 'modded']
  const file = (mode, size) => `/media/worlds/minecraft/mode-${mode}-owner-v3-${size}.webp`
  const root = document.documentElement
  const style = document.createElement('style')
  style.textContent = [
    '.gs-modebg{position:fixed;inset:0;height:100lvh;overflow:hidden;pointer-events:none}',
    '.gs-modebg>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%;pointer-events:none}',
    // a soft veil keeps the headings and cards readable on bright pictures
    '.gs-modebg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgb(6 10 16/.5),rgb(6 10 16/.1) 55%,rgb(6 10 16/.22)),linear-gradient(0deg,rgb(6 10 16/.45),transparent 40%)}',
    'html[data-mode-bg] body .l2a .scene:not(#a):not(#b):not(#c):not(#d):not(#e)::before{background-image:none!important}',
  ].join('')
  document.head.appendChild(style)

  const modeOf = () => {
    const m = location.pathname.replace(/^\/en(?=\/)/, '').match(/^\/minecraft\/([^/]+)\/?$/)
    return m && MODES.includes(m[1]) ? m[1] : null
  }
  const phone = () => innerWidth < 768 && innerHeight > innerWidth

  function layer(mode, tall) {
    const host = document.createElement('div'); host.className = 'gs-modebg'
    const img = document.createElement('img'); img.alt = ''; img.decoding = 'async'; img.setAttribute('aria-hidden', 'true')
    if (tall) { img.src = file(mode, 'p1080'); img.srcset = `${file(mode, 'p720')} 720w, ${file(mode, 'p1080')} 1080w`; img.sizes = '100vw'; img.style.objectPosition = '50% 50%' }
    else { img.src = file(mode, 1600); img.srcset = [800, 1600, 2560].map(w => `${file(mode, w)} ${w}w`).join(', '); img.sizes = '100vw' }
    img.dataset.gsImg = 'done' // the site hides new pictures until warmed; this one shows at once
    host.appendChild(img)
    return host
  }

  let shown = ''
  function sync() {
    const mode = modeOf(), scene = mode && document.querySelector('.l2a .scene')
    if (!mode || !scene) {
      delete root.dataset.modeBg
      document.querySelectorAll('.gs-modebg').forEach(el => el.remove()); shown = ''
      return
    }
    root.dataset.modeBg = mode
    const tall = phone(), key = `${mode}|${tall ? 'p' : 'w'}`
    if (!scene.querySelector(':scope>.gs-modebg') || shown !== key) {
      document.querySelectorAll('.gs-modebg').forEach(el => el.remove())
      scene.prepend(layer(mode, tall)); shown = key
    }
  }

  let queued = false
  const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; sync() }) }
  new MutationObserver(muts => { if (muts.some(m => !(m.target instanceof Element && m.target.closest('.gs-modebg')))) schedule() })
    .observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-world'] })
  addEventListener('popstate', schedule)
  for (const m of ['pushState', 'replaceState']) { const orig = history[m]; history[m] = function () { const r = orig.apply(this, arguments); schedule(); return r } }
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(schedule, 200) })
  schedule()
})()
