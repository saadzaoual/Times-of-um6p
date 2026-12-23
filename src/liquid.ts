/*
  The moving part of the glass (its look is in glass.css).
  - One listener for the whole page tells the piece under the pointer where the pointer is,
    so light follows it and the liquid floods in from that side.
  - lens() bends what lies behind a piece near its edge, as thick glass does. Only Chromium can
    filter a backdrop this way; other browsers keep the plain glass.
*/

const nav = navigator as Navigator & { deviceMemory?: number }
/** Few cores or little memory: no backdrop effects, nothing that moves by itself. */
export const lite = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4

const PIECES =
  '.btn, .round, .more-tile, .player-back, .player-next, .intro-skip, .chip, .seg button, .avatar, .mode-switch, .theme-switch, .lang'

export function startLiquid() {
  document.documentElement.classList.toggle('is-lite', lite)

  const aim = (e: PointerEvent) => {
    const el = (e.target as Element | null)?.closest?.<HTMLElement>(PIECES)
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`)
    el.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`)
  }
  let last: PointerEvent | null = null
  const later = (e: PointerEvent) => {
    if (!last) requestAnimationFrame(() => { if (last) aim(last); last = null })
    last = e
  }
  // entering and pressing count at once, so the flood starts from the right place
  document.addEventListener('pointerover', aim, { passive: true })
  document.addEventListener('pointerdown', aim, { passive: true })
  if (matchMedia('(pointer: fine)').matches) document.addEventListener('pointermove', later, { passive: true })
}

const canBend = !lite && /Chrome\//.test(navigator.userAgent) && matchMedia('(pointer: fine)').matches && CSS.supports('backdrop-filter', 'url(#a)')
const SVG = 'http://www.w3.org/2000/svg'
let count = 0

/** Red and green say how far each pixel looks inwards: not at all in the middle, most at the edge. */
function bendMap(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(w, h)
  const r = Math.min(w, h) / 2
  const depth = r * 0.72
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      // nearest point on the capsule's spine, then the way out from it
      const px = x + 0.5, py = y + 0.5
      const vx = px - Math.min(Math.max(px, r), w - r)
      const vy = py - Math.min(Math.max(py, r), h - r)
      const d = Math.hypot(vx, vy) || 1
      const k = Math.min(1, Math.max(0, 1 - (r - d) / depth)) ** 2
      const i = (y * w + x) * 4
      img.data[i] = 127.5 - 127.5 * (vx / d) * k
      img.data[i + 1] = 127.5 - 127.5 * (vy / d) * k
      img.data[i + 2] = 128
      img.data[i + 3] = 255
    }
  ctx.putImageData(img, 0, 0)
  return c.toDataURL()
}

/** Ref callback: `<div ref={lens}>`. */
export function lens(el: HTMLElement | null) {
  if (!el || !canBend) return
  const holder = document.createElementNS(SVG, 'svg')
  holder.setAttribute('width', '0')
  holder.setAttribute('height', '0')
  holder.setAttribute('aria-hidden', 'true')
  holder.style.position = 'absolute'
  document.body.append(holder)
  let size = ''
  const ro = new ResizeObserver(() => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight)
    if (!w || !h || size === `${w}x${h}`) return
    size = `${w}x${h}`
    const id = `lens-${++count}`
    const box = `x="0" y="0" width="${w}" height="${h}"`
    holder.innerHTML =
      `<filter id="${id}" ${box} filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">` +
      `<feImage href="${bendMap(w, h)}" ${box} preserveAspectRatio="none" result="map"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${Math.round(h * 0.9)}" xChannelSelector="R" yChannelSelector="G"/></filter>`
    el.style.setProperty('--lens', `url(#${id})`)
    el.dataset.lens = ''
  })
  ro.observe(el)
  return () => {
    ro.disconnect()
    holder.remove()
    delete el.dataset.lens
  }
}
