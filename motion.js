const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const ease = 'cubic-bezier(.2,.78,.22,1)'
const running = new WeakMap()

// Interrupt an unfinished entrance instead of queuing another screen behind it.
export function enter(el, x=0, y=10, scale=.99) {
  if (!el || reduced.matches) return
  running.get(el)?.cancel()
  const animation = el.animate([
    {opacity:.25, transform:`translate(${x}px,${y}px) scale(${scale})`},
    {opacity:1, transform:'none'}
  ], {duration:290, easing:ease})
  running.set(el,animation)
}

export function slideFilter(previous) {
  const current=document.querySelector('.tabs .chosen')
  if (!current || !previous || reduced.matches) return
  const next=current.getBoundingClientRect()
  const offset=previous.left-next.left
  if (!offset) return
  current.animate([
    {transform:`translateX(${offset}px) scaleX(${previous.width/next.width})`},
    {transform:'none'}
  ], {duration:270,easing:ease,pseudoElement:'::after'})
  enter(current.parentElement.nextElementSibling, -Math.sign(offset)*15,0,1)
}

export function revealMessage(previous) {
  const el=document.querySelector('.ac-bubble:last-child')
  if (el && previous && previous!==el.dataset.key) enter(el,0,9,.97)
}

// A fractional slot lets the highlight move between tabs without selecting them.
export function followPointer(dock) {
  const reset = () => {
    dock.style.removeProperty('--pointer-slot')
    dock.classList.remove('tracking')
  }
  dock.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches || !dock.childElementCount) return
    const rect = dock.getBoundingClientRect()
    const inset = dock.firstElementChild.offsetLeft + dock.clientLeft
    const count = dock.childElementCount
    const step = (rect.width - 2 * inset) / count
    const slot = (event.clientX - rect.left - inset) / step - .5
    dock.classList.add('tracking')
    dock.style.setProperty('--pointer-slot', Math.max(0, Math.min(count - 1, slot)))
  })
  for (const type of ['pointerleave', 'pointercancel', 'pointerdown']) {
    dock.addEventListener(type, reset)
  }
  window.addEventListener('blur', reset)
  window.addEventListener('resize', reset)
  document.addEventListener('keydown', reset)
  reduced.addEventListener('change', reset)
}
