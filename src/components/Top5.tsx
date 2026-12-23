import { useLayoutEffect, useRef, useState } from 'react'
import { brandOf, EP, TOP5, type Episode } from '../data/catalog'
import { useApp } from '../store'
import { ListButton, ShowMark } from './Cards'
import { Icon, Thumb } from './Media'
import Numeral, { NumeralFill, numeralLevels } from './Numeral'
import { Steps, Title } from './Row'

/*
  Top 5: one card is on stage. It widens, its picture zooms, its numeral grows and fills with the
  ribbon, and its title and Play come up. It is number 1 until the visitor points at another card,
  tabs to it, or uses the arrows. A finger has no hover, so there the first tap puts a card on
  stage and the second opens it.

  Every part of a card has a pose for each point o between 0 (waiting) and 1 (on stage). Poses are
  transforms and opacities only, and change evenly with o, so the browser can glide between them
  on the graphics side, without laying out or repainting anything. Sizes (--s, --d…) are in blocks.css.
*/
const CROP = '(var(--tl) - var(--tw)) / 2' // cut from each side of a waiting card's picture
const LEVEL = (o: number) => `var(--num) * 1.35185 * (var(--lo) + (var(--hi) - var(--lo)) * ${o})`
const POSES = {
  figure: (o: number) => `translate(calc(var(--num) * ${-0.06 * o}), calc(var(--num) * ${0.2974 + 0.09 * (1 - o)})) scale(calc(var(--ns) + (1 - var(--ns)) * ${o}))`,
  // the liquid: a window slides up from the foot of the numeral, and the figure in it stays put
  fill: (o: number) => `translateY(calc(${LEVEL(o)}))`,
  liquid: (o: number) => `translateY(calc(${LEVEL(o)} * -1))`,
  tile: (o: number) => `translateX(calc(var(--s) + var(--d) * ${o} - (var(--tw) + var(--tl)) / 2 - ${CROP} * ${o})) scale(${1 + 0.03 * o})`,
  // two frames that hide a side each, and the picture held still inside them
  right: (o: number) => `translateX(calc(${CROP} * ${o - 1}))`,
  left: (o: number) => `translateX(calc(${CROP} * ${2 - 2 * o}))`,
  inner: (o: number) => `translateX(calc(${CROP} * ${o - 1}))`,
  art: (o: number) => `scale(${1 + 0.07 * o})`,
  glow: (o: number) => `scaleX(calc(var(--tr) + (1 - var(--tr)) * ${o}))`, // as wide as the picture shows
}
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const FADES = {
  glow: (o: number) => o,
  dim: (o: number) => 1 - o,
  ring: (o: number) => clamp((o - 0.5) * 2),
  mark: (o: number) => clamp(1 - o * 3),
  copy: (o: number) => clamp((o - 0.75) * 4), // from here on the crop no longer reaches the text
}
const pushed = (x: number) => `translateX(calc(var(--d) * ${x}))`

/** Names a part for the glide and puts it in its resting pose. */
const pose = (name: keyof typeof POSES, on: boolean) => ({ 'data-pose': name, style: { transform: POSES[name](+on) } })
const fade = (name: keyof typeof FADES, on: boolean) => ({ 'data-fade': name, style: { opacity: FADES[name](+on) } })

const PACE = 12 // how fast a card settles
const LENGTH = 700 // ms
const STEPS = 28
const canCurve = CSS.supports('transition-timing-function', 'linear(0, 1)')

/** Glides the row to its new resting poses. Each card's way is a critically damped spring, worked
    out once and handed to the browser as an easing curve. All cards share one pace, so their widths
    always add up; and a card called back halfway turns round from the speed it has, where a CSS
    transition would stop and start again. */
function useGlide(on: number, count: number) {
  const track = useRef<HTMLDivElement>(null)
  const ways = useRef(Array.from({ length: count }, (_, i) => ({ goal: +(i === 0), a: 0, b: 0 })))
  const running = useRef<Animation[]>([])

  useLayoutEffect(() => {
    if (ways.current[on].goal === 1) return
    const clock = running.current.find((r) => r.playState === 'running' || r.pending)
    const now = clock ? Number(clock.currentTime ?? 0) / 1000 : Infinity
    ways.current = ways.current.map(({ goal, a, b }, i) => {
      const left = now === Infinity ? 0 : Math.exp(-PACE * now)
      const place = goal + (left && (a + b * now) * left)
      const speed = left && (b - PACE * (a + b * now)) * left
      const next = +(i === on)
      return { goal: next, a: place - next, b: speed + PACE * (place - next) }
    })
    running.current.forEach((r) => r.cancel())
    running.current = []
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const play = (el: Element, from: Keyframe, to: Keyframe, at: number[], frame: (v: number) => Keyframe) => {
      if (at.every((v) => Math.abs(v - at[STEPS]) < 0.001)) return
      const curve = canCurve ? `linear(${at.map((v) => v.toFixed(4)).join()})` : 'linear'
      running.current.push(el.animate(canCurve ? [from, to] : at.map(frame), { duration: LENGTH, easing: curve }))
    }
    const before = Array<number>(STEPS + 1).fill(0)
    ways.current.forEach(({ goal, a, b }, i) => {
      const card = track.current!.children[i]
      const way = before.map((_, k) => {
        const s = (k / STEPS) * (LENGTH / 1000)
        return k === STEPS ? goal : goal + (a + b * s) * Math.exp(-PACE * s)
      })
      const shift = (v: number) => ({ transform: pushed(v) })
      play(card, shift(0), shift(1), [...before], shift)
      card.querySelectorAll<HTMLElement>('[data-pose]').forEach((el) => {
        const f = (v: number) => ({ transform: POSES[el.dataset.pose as keyof typeof POSES](v) })
        play(el, f(0), f(1), way, f)
      })
      card.querySelectorAll<HTMLElement>('[data-fade]').forEach((el) => {
        const f = (v: number) => ({ opacity: v })
        play(el, f(0), f(1), way.map(FADES[el.dataset.fade as keyof typeof FADES]), f)
      })
      way.forEach((v, k) => (before[k] += v))
    })
  }, [on])
  return track
}

function RankCard({ ep, rank, stage, onStage }: { ep: Episode; rank: number; stage: number; onStage: () => void }) {
  const app = useApp()
  const { t } = app
  const b = brandOf(ep.show)
  const on = stage === rank
  return (
    <article
      className={`card card-rank ${on ? 'is-on' : ''}`}
      style={{ transform: pushed(+(stage < rank)) }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onStage()}
    >
      <span className="rank-figure" {...pose('figure', on)}>
        <span className="rank-well" style={numeralLevels(rank)} aria-hidden="true">
          <span className="rank-fill" {...pose('fill', on)}>
            <NumeralFill rank={rank} {...pose('liquid', on)} />
          </span>
        </span>
        <Numeral rank={rank} />
      </span>
      <div className="tile theme-dark" {...pose('tile', on)}>
        <span className="rank-glow" {...pose('glow', on)}>
          <span {...fade('glow', on)} />
        </span>
        <div className="rank-crop" {...pose('right', on)}>
          <div className="rank-crop is-hit" {...pose('left', on)}>
            <div className="rank-inner" {...pose('inner', on)}>
              <button
                className="tile-media"
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && onStage()}
                onClick={() => (on ? app.openShow(ep.show, ep) : onStage())}
                aria-label={`${rank}. ${ep.show.title}: ${ep.title}`}
              >
                <span className="rank-art" {...pose('art', on)}>
                  {b ? <img src={b.poster} alt="" loading="lazy" draggable={false} /> : <Thumb id={ep.id} />}
                </span>
                <span className="poster-shade" />
                <span className="rank-mark" {...fade('mark', on)}>
                  <ShowMark show={ep.show} className="poster-mark" />
                </span>
                <span className="rank-dim" {...fade('dim', on)} />
              </button>
              <div className="lead-copy" inert={!on} {...fade('copy', on)}>
                <ShowMark show={ep.show} />
                <p className="clamp2">{ep.title}</p>
                <div className="lead-actions">
                  <button className="btn btn-small btn-play" onClick={() => app.play(ep)}>
                    {Icon.play}
                    {t.play}
                  </button>
                  <ListButton k={'ep:' + ep.id} />
                </div>
              </div>
              <span className="rank-ring" {...fade('ring', on)} />
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Top5() {
  const { t } = useApp()
  const [on, setOn] = useState(0)
  const track = useGlide(on, TOP5.length)

  const step = (dir: 1 | -1) => {
    const i = Math.min(TOP5.length - 1, Math.max(0, on + dir))
    setOn(i)
    const el = track.current!
    el.scrollTo({ left: i * ((el.children[0] as HTMLElement).offsetWidth + parseFloat(getComputedStyle(el).columnGap)), behavior: 'smooth' })
  }

  return (
    <section className="row row-rank">
      <div className="row-head">
        <Title title={t.top5} />
        <Steps onStep={step} atStart={on === 0} atEnd={on === TOP5.length - 1} />
      </div>
      <div className="row-track" ref={track}>
        {TOP5.map((id, i) => (
          <RankCard key={id} ep={EP[id]} rank={i + 1} stage={on + 1} onStage={() => setOn(i)} />
        ))}
      </div>
    </section>
  )
}
