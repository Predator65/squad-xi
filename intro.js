// The diagonal of the X folds into the cap of the I.
export function logo() {
  return `<svg class="xi-mark" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <rect width="64" height="64" rx="17" fill="#073834"/>
    <g transform="translate(5 0) skewX(-9)" fill="#73ffcd">
      <path class="xi-rise" d="M5 49 30 15H55V24H35L17 49Z"/>
      <path class="xi-post" d="M45 26H55V49H45Z"/>
      <path class="xi-cross" fill="#d2fff1" d="M5 15H17L39 49H27Z" stroke="#073834" stroke-width="4" paint-order="stroke"/>
    </g>
  </svg>`
}

let active
export function startIntro() {
  if (active || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const screen = document.createElement('div')
  screen.className = 'xi-intro'
  screen.setAttribute('aria-hidden','true')
  screen.innerHTML = `<svg class="xi-ground" viewBox="-640 -400 1280 800" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <g stroke="currentColor" stroke-width="1.5">
      <path d="M-580 -350H580V350H-580Z M0 -350V350 M-580 -198H-409V198H-580 M580 -198H409V198H580 M-580 -90H-515V90H-580 M580 -90H515V90H580"/>
      <circle r="148"/><circle r="150" opacity=".2"/>
      <path d="M-409 -74Q-342 0 -409 74 M409 -74Q342 0 409 74"/>
    </g>
    <circle class="xi-arc" r="148" pathLength="100" stroke="#89ffdc" stroke-width="2" stroke-dasharray="16 34"/>
  </svg>
  <div class="xi-lockup">${logo()}<div class="xi-word">Squad <span>XI</span></div></div>`
  function dismiss() {
    if (active?.screen !== screen) return
    clearTimeout(active.timer)
    active = null
    document.removeEventListener('keydown', skip)
    screen.classList.add('xi-exit')
    setTimeout(() => screen.remove(),280)
  }
  function skip(event) {
    if (event.key === 'Escape') dismiss()
  }
  screen.addEventListener('click',dismiss,{once:true})
  document.addEventListener('keydown',skip)
  active = {screen, dismiss, start:performance.now(), timer:setTimeout(dismiss,3700)}
  document.body.append(screen)
}

export function finishIntro() {
  if (!active) return
  clearTimeout(active.timer)
  active.timer = setTimeout(active.dismiss,Math.max(0,1500-(performance.now()-active.start)))
}
