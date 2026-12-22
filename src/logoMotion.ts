/* The Times of UM6P logo animation, drawn from the official logo's vector paths.
   It follows the approved cut of TIMEofUM6P.mov (timings measured on the clip): lines draw
   the wordmark while it pulls back, it fills in white, then the "of" turns red.
   Vector on a canvas instead of video: sharp on any screen, nothing to download or decode,
   and the drawing resolution can drop on slow devices while things move. */

/** [x, y, path]: the paths of public/brand/logos/times-of-um6p_color-dark.svg (y points up) */
type Glyph = [number, number, string]
const LETTERS: Glyph[] = [
  [739.237, 513.5285, 'M0 0C-13.395 0-18.607 13.9-18.607 59.551-18.607 73.441-17.86 86.099-16.375 97.514-12.647 100.242-8.677 101.484-4.465 101.484 8.193 101.484 15.88 90.816 15.88 49.378 15.88 13.153 12.405 0 0 0M12.91 109.182C1.495 109.182-7.687 107.444-15.386 103.969-8.435 144.407 9.435 169.228 42.681 182.371L41.691 185.108C-29.034 168.976-75.674 127.79-75.674 69.482-75.674 19.598-43.913-4.96-.738-4.96 40.691-4.96 72.956 19.598 72.956 56.571 72.956 88.331 49.873 109.182 12.91 109.182'],
  [101.9223, 315.0716, 'M0 0V-5.934H148.378V0H114.991V254.807C148.378 250.73 179.531 220.318 207.346 156.518H207.723V261.12H-58.968V156.518H-58.591C-30.775 220.318 .377 250.73 33.387 254.807V0Z'],
  [344.6643, 315.0716, 'M0 0H-18.544V-5.934H92.717V0H74.174V186.93L-21.141 153.558 0 135.377Z'],
  [381.7852, 38.73761, 'M0 0-51.946-51.946 0-103.892 51.946-51.946Z'],
  [469.7271, 315.0716, 'M0 0H-18.543V-5.934H5.968C11.529 28.096 39.142 55.029 74.174 60.669V145.404C81.226 148.741 88.641 150.221 96.055 150.221 112.016 150.221 116.456 140.571 116.456 111.639V56.096C122.516 53.483 127.978 50.041 132.722 45.873L133.033 47.419 133.461 49.547 135.59 60.135H146.389 146.872C150.813 81.827 159.787 110.032 190.645 115.444V127.585C190.645 133.897 190.267 139.454 189.528 144.649 196.957 148.363 204.734 150.221 212.526 150.221 228.472 150.221 232.927 140.571 232.927 111.639V106.559C241.764 99.227 245.944 88.744 245.944 78.294 245.944 66.395 240.963 56.17 232.927 49.524V0H218.098V-5.934H325.659V0H307.116V127.585C307.116 165.427 292.65 185.088 261.12 185.088 239.979 185.088 219.94 173.581 188.788 148.363 183.971 172.479 169.867 185.088 144.649 185.088 123.885 185.088 104.224 173.959 74.174 149.843V186.93L-21.141 153.558 0 135.377Z'],
  [872.7167, 144.8276, 'M0 0C15.961 0 37.465-27.438 37.465-59.708 37.465-78.629 33.387-93.473 22.998-106.822 .755-83.823-15.206-52.671-15.206-21.881-15.206-8.154-9.634 0 0 0M34.127-179.893C68.632-179.893 93.473-166.529 109.056-142.791L108.679-142.429C105.342-143.169 101.642-143.531 97.927-143.531 73.072-143.531 46.374-129.82 25.233-109.041 69.735-92.355 93.473-65.28 93.473-34.49 93.473-7.415 69.372 12.986 34.505 12.986-24.84 12.986-61.188-31.892-61.188-86.043-61.188-143.531-18.166-179.893 34.127-179.893'],
  [1108.3464, 207.13239, 'M0 0-27.815 14.829C-49.696 26.335-55.631 35.607-55.631 48.578-55.631 58.968-47.476 68.239-31.153 68.239-29.296 68.239-26.698 67.877-24.856 67.122L18.181 5.934H18.543L33.01 64.54C14.844 71.214-4.455 75.291-28.555 75.291-77.889 75.291-108.302 50.813-108.302 13.349-108.302-14.844-93.473-32.27-62.683-48.594L-38.205-61.58C-22.621-69.735-15.947-76.047-15.947-87.176-15.947-102.382-27.075-110.914-43.399-110.914-47.839-110.914-50.436-110.536-55.631-109.057L-101.627-47.477H-101.99L-113.496-107.939C-87.538-115.731-63.045-117.588-45.619-117.588 0-117.588 38.944-93.85 38.944-55.268 38.944-32.27 25.595-13.726 0 0'],
  [320.6429, 334.87519, 'M0 0 29.528-13.153 33.74-107.687C35.972-155.823 22.325-175.926-5.708-175.926-31.761-175.926-45.904-159.551-45.904-108.677V-13.153L-23.821 0H-122.578L-100.495-13.153V-105.212C-100.495-158.308-78.16-183.613-19.851-183.613 24.557-183.613 41.68-167.491 43.913-115.627L48.378-13.153 70.461 0Z'],
  [623.6057, 439.85099, 'M0 0C-2.059-.791-4.19-1.449-6.396-1.97-10.627-2.968-15.095-3.53-19.866-3.53-32.444-3.53-42.251 .492-49.233 6.639-52.504 9.519-55.149 12.862-57.153 16.495L-46.04-69.707H-70.851V-73.677H27.654V-69.707H8.793Z'],
  [544.3225, 315.0716, 'M0 0C-.391-1.943-.764-3.919-1.113-5.934H10.807 14.423V0H11.531Z'],
  [557.9575, 357.4532, 'M0 0 .552-4.283 2.721-21.11 2.722-21.111 4.436-34.412 5.008-38.846C5.433-37.126 5.867-35.409 6.523-33.805 7.49-31.44 8.733-29.242 10.152-27.178 16.489-17.963 27.003-12.005 39.178-12.005 39.819-12.005 40.453-12.021 41.082-12.052 41.12-10.561 41.254-9.008 41.495-7.388L45.087 15.846V15.847L45.108 15.986 46.127 22.578H8.219-5.162-7.445L-14.064-4.796-18.323-22.408-18.839-24.545-21.995-37.594-34.983-91.312-39.135-80.421-60.577-24.178-78.401 22.578H-83.321-154.328L-132.002 9.183V8.93L-153.833-152.105H-169.712V-156.075H-109.424V-152.105H-134.983L-128.274 .242-65.996-157.318H-52.348V-157.317H-52.347L-12.455-37.431-7.858-23.615-4.528-13.608Z'],
  [899.1312, 442.8148, 'M0 0V103.969H2.728C22.578 103.969 35.972 86.847 35.972 54.348 35.972 20.598 21.588 .253 0 0M3.969 107.94H-76.675L-54.591 94.544V-66.743H-74.442V-70.714H22.324V-66.743H0V-3.97C59.551-3.475 93.049 17.87 93.049 54.591 93.049 85.362 65.006 107.94 3.969 107.94'],
]
const OF: Glyph[] = [
  [605.1038, 328.28089, 'M0 0 1.125 7.275 3.447 22.296C3.373 22.731 3.34 23.185 3.255 23.615 1.98 30.112-.525 36.019-4.079 41.143-7.885 46.631-12.928 51.182-18.921 54.636-26.917 59.245-36.629 61.869-47.596 61.869-52.252 61.869-56.797 61.399-61.203 60.541-72.69 58.301-83.185 53.312-91.907 46.325-98.802 40.801-104.593 34.04-108.899 26.432-111.051 22.628-112.833 18.612-114.196 14.433-114.958 12.098-115.553 9.703-116.045 7.275-116.873 3.184-117.343-1.018-117.343-5.309-117.343-10.588-116.6-15.59-115.193-20.232-114.254-23.327-113.02-26.262-111.514-29.015-110.007-31.766-108.228-34.335-106.199-36.695-101.127-42.595-94.494-47.197-86.659-50.121-82.35-51.73-77.653-52.789-72.675-53.32L-71.797-49.69C-76.962-45.968-78.317-37.211-78.317-27.703-78.317-19.847-77.426-6.579-75.241 7.275-72.639 23.769-68.195 41.081-61.203 51.116-57.491 56.442-53.068 59.73-47.816 59.73-42.483 59.73-39.231 56.797-37.31 52.292-35.871 48.914-35.18 44.65-34.925 40.075-34.84 38.549-34.803 36.99-34.803 35.417-34.803 26.669-35.685 13.477-37.791 0Z'],
  [680.7274, 270.25129, 'M0 0 .428 2.128H-17.697C-17.858 4.089-18.61 5.816-19.727 7.44-19.917 7.716-20.145 7.983-20.355 8.254-25.494 14.884-36.25 20.11-36.25 33.266-36.25 38.28-34.437 43.719-30.945 47.905-28.335 51.033-24.784 53.457-20.355 54.484-18.858 54.831-17.264 55.023-15.569 55.023-10.286 55.023-7.169 53.103-5.941 49.44-5.532 48.219-5.332 46.805-5.332 45.203V45.202C-5.332 43.23-5.666 41.405-6.309 39.749-8.237 34.783-12.955 31.346-19.825 30.062-20.045 16.633-11.509 9.808-1.064 9.808 12.376 9.808 21.757 20.045 21.757 33.474 21.757 38.436 20.378 43.186 17.529 47.186 12.781 53.853 3.95 58.434-9.381 58.434-13.427 58.434-17.062 58.019-20.355 57.249-42.751 52.013-48.799 29.828-52.883 2.128H-64.612L-65.039 0H-53.311L-58.851-35.838-61.156-50.755-62.281-58.03-63.3-64.624-65.033-75.836-65.03-75.834C-65.032-75.836-65.033-75.838-65.034-75.84L-67.189-89.787-68.243-96.605C-69.292-103.642-67.239-108.468-64.292-112.753-61.826-116.339-58.745-119.556-56.308-123.355-53.982-126.984-52.246-131.144-52.246-136.706-52.246-139.862-52.72-142.664-53.563-145.118-54.733-148.523-56.65-151.218-59.209-153.052-61.017-154.347-63.147-155.198-65.532-155.602-66.539-155.772-67.574-155.895-68.671-155.895-72.401-155.895-75.133-154.228-76.657-151.73-77.572-150.231-78.052-148.432-78.052-146.515-78.052-141.075-75.053-136.834-69.952-134.248-69.44-133.988-68.866-133.779-68.313-133.553-67.028-133.029-65.675-132.564-64.183-132.23-64.211-130.576-64.375-129.026-64.661-127.579-65.543-123.113-67.603-119.657-70.38-117.162-73.902-113.998-78.585-112.394-83.592-112.394-91.327-112.394-98.059-116.058-102.021-122.033-104.398-125.619-105.777-130.037-105.777-134.994-105.777-148.007-95.541-159.944-76.988-159.944-72.649-159.944-68.745-159.37-65.183-158.369-62.917-157.731-60.832-156.871-58.852-155.884-56.647-154.784-54.564-153.538-52.687-152.061-38.848-141.176-33.504-120.881-30.71-103.221L-23.827-58.81-23.706-58.03-22.578-50.755-20.355-36.407-14.713 0Z'],
]

/** the logo's own box, from its SVG viewBox */
const BOX = { x: 40.86, y: 36.69, w: 1108.83, h: 483.79 }
export const LOGO_RATIO = BOX.h / BOX.w
const RED = [230, 60, 23]

/** intro: moves until SETTLED, then holds the finished logo until INTRO_S */
export const INTRO_S = 2.65
const SETTLED = 2.15
/** nav replay */
export const REPLAY_S = 1.9

type Contour = { path: Path2D; len: number; start: number; delay: number; of: boolean }
type Shapes = { letters: Path2D; of: Path2D; contours: Contour[] }
let shapes: Shapes | null = null

function getShapes(): Shapes {
  if (shapes) return shapes
  const place = ([e, f]: Glyph) => ({ a: 1, b: 0, c: 0, d: -1, e, f })
  const join = (glyphs: Glyph[]) => {
    const p = new Path2D()
    for (const g of glyphs) p.addPath(new Path2D(g[2]), place(g))
    return p
  }
  const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const contours: Contour[] = []
  const all: [Glyph, boolean][] = [...LETTERS.map((g): [Glyph, boolean] => [g, false]), ...OF.map((g): [Glyph, boolean] => [g, true])]
  for (const [g, of] of all) {
    // one contour per "M", so each outline draws itself at its own pace
    for (const d of g[2].split(/(?=M)/)) {
      ruler.setAttribute('d', d)
      const path = new Path2D()
      path.addPath(new Path2D(d), place(g))
      const n = contours.length
      contours.push({ path, len: ruler.getTotalLength(), start: (n * 0.382) % 1, delay: ((n * 0.618) % 1) * 0.12, of })
    }
  }
  return (shapes = { letters: join(LETTERS), of: join(OF), contours })
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
/** progress of t between a and b, 0 to 1 */
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const easeInOut = (v: number) => v * v * (3 - 2 * v)

/** Outlines, drawn from p = 0 to 1. `width` is in logo units. */
function strokeLines(ctx: CanvasRenderingContext2D, t: number, seconds: number, width: number, color: string, withOf: boolean) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineJoin = 'round'
  for (const c of getShapes().contours) {
    if (c.of && !withOf) continue
    const p = easeInOut(span(t, c.delay, seconds))
    if (p <= 0) continue
    // long outlines draw from two places at once, like the original
    const part = c.len > 900 ? c.len / 2 : c.len
    ctx.setLineDash(p < 1 ? [part * p, part * (1 - p)] : [])
    ctx.lineDashOffset = -c.start * c.len
    ctx.stroke(c.path)
  }
  ctx.setLineDash([])
}

/** The intro frame at `t` seconds, on a black W x H (CSS px) canvas. */
export function drawIntro(ctx: CanvasRenderingContext2D, W: number, H: number, t: number) {
  const { letters, of } = getShapes()
  // same size as the clip on wide screens; phones get a larger logo than a 16:9 frame allows
  const width = Math.max(0.369 * Math.min(W, (H * 16) / 9), Math.min(0.62 * W, 300))
  const zoom = t >= SETTLED ? 1 : 1 + 3.3 * (Math.exp(-2.35 * t) - Math.exp(-2.35 * SETTLED))
  const k = (width / BOX.w) * zoom
  ctx.save()
  ctx.translate(W / 2, H * 0.485)
  ctx.scale(k, k)
  ctx.translate(-(BOX.x + BOX.w / 2), -(BOX.y + BOX.h / 2))

  const lines = 1 - span(t, 1.1, 1.3)
  if (lines > 0) {
    ctx.globalAlpha = lines
    strokeLines(ctx, t, 0.7, (1 + 1.6 * clamp((zoom - 1) / 2.3) ** 1.5) / k, '#fff', true)
  }
  const fill = span(t, 0.93, 1.25)
  if (fill > 0) {
    ctx.globalAlpha = fill
    ctx.fillStyle = '#fff'
    ctx.fill(letters)
    const r = span(t, 1.55, 1.8)
    ctx.fillStyle = `rgb(${RED.map((c) => Math.round(255 + (c - 255) * r)).join(',')})`
    ctx.fill(of)
  }
  ctx.restore()
}

/** The nav replay at `t` seconds, no zoom. The letters fade to leave the red "of", then the
    lines redraw them and they fill in, so the bar is never empty. First and last frame = the logo. */
export function drawReplay(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, color: string, pad: number) {
  const { letters, of } = getShapes()
  const k = (W - 2 * pad) / BOX.w
  ctx.save()
  ctx.translate(pad, (H - BOX.h * k) / 2)
  ctx.scale(k, k)
  ctx.translate(-BOX.x, -BOX.y)
  const lines = 1 - span(t, 1.6, 1.85)
  if (t > 0.4 && lines > 0) {
    ctx.globalAlpha = lines
    strokeLines(ctx, t - 0.4, 0.95, 0.8 / k, color, false)
  }
  const fill = t < 1 ? 1 - span(t, 0, 0.4) : span(t, 1.4, REPLAY_S - 0.05)
  if (fill > 0) {
    ctx.globalAlpha = fill
    ctx.fillStyle = color
    ctx.fill(letters)
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = `rgb(${RED.join(',')})`
  ctx.fill(of)
  ctx.restore()
}

/** how much a slow device may stretch the animation, in all */
const SLACK_MS = 400

type Draw = (ctx: CanvasRenderingContext2D, W: number, H: number, t: number) => void

/** Plays `draw` on a canvas for `seconds`. Returns a function that stops it.
    - A busy phone slows the motion a little instead of skipping, by SLACK_MS at most.
    - `adapt`: if frames run late, the resolution drops while moving; the still frame is always full. */
export function play(canvas: HTMLCanvasElement, seconds: number, draw: Draw, done: () => void, opts: { opaque?: boolean; settled?: number; adapt?: boolean } = {}) {
  const ctx = canvas.getContext('2d', { alpha: !opts.opaque })
  if (!ctx) {
    done()
    return () => {}
  }
  const settled = opts.settled ?? seconds
  let W = 0
  let H = 0
  let full = 1
  let res = 0
  let t = 0
  let last = 0
  let late = 0
  let slack = SLACK_MS
  let raf = 0
  let timer = 0

  const setRes = (r: number) => {
    res = r
    canvas.width = Math.round(W * r)
    canvas.height = Math.round(H * r)
  }
  const measure = () => {
    W = canvas.clientWidth
    H = canvas.clientHeight
    full = Math.min(devicePixelRatio || 1, 3)
    setRes(full)
  }
  const paint = () => {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    ctx.clearRect(0, 0, W, H)
    draw(ctx, W, H, t)
  }
  const frame = (now: number) => {
    const gap = last ? now - last : 16
    last = now
    // smooth over a hiccup instead of skipping, but never add more than SLACK_MS in all
    const held = Math.min(Math.max(0, gap - 50), slack)
    slack -= held
    t += (gap - held) / 1000
    if (t >= settled) {
      // nothing moves any more: one sharp frame, then no more work
      const hold = Math.max(0.25, seconds - t)
      t = seconds
      if (res !== full) setRes(full)
      paint()
      timer = window.setTimeout(done, settled < seconds ? hold * 1000 : 0)
      return
    }
    // a steady 30 fps (phones saving battery) is fine; below about 22 fps the device is struggling
    late = gap > 45 ? late + 1 : Math.max(0, late - 0.5)
    if (opts.adapt && late >= 4 && res > 1) {
      setRes(Math.max(1, res * 0.66))
      late = 0
    }
    paint()
    raf = requestAnimationFrame(frame)
  }
  const onResize = () => {
    measure()
    paint()
  }

  measure()
  paint()
  raf = requestAnimationFrame(frame)
  addEventListener('resize', onResize)
  return () => {
    cancelAnimationFrame(raf)
    clearTimeout(timer)
    removeEventListener('resize', onResize)
  }
}

/** The intro. With reduced motion it is just the finished logo, for a second. */
export const playIntro = (canvas: HTMLCanvasElement, still: boolean, done: () => void) =>
  still
    ? play(canvas, 1, (c, W, H) => drawIntro(c, W, H, INTRO_S), done, { opaque: true, settled: 0 })
    : play(canvas, INTRO_S, drawIntro, done, { opaque: true, settled: SETTLED, adapt: true })
