import { useEffect, useRef, useState } from 'react'
import { brandOf, EP, FEATURED, fmtDate, isNew, type Episode } from '../data/catalog'
import { useApp } from '../store'
import { lens } from '../liquid'
import { ShowMark } from './Cards'
import { Icon, Thumb, Trailer, useMedia } from './Media'

const SLIDE_MS = 15000
const TRAILER_DELAY = 2600
const N = FEATURED.length
const mod = (a: number, n: number) => ((a % n) + n) % n

/*
  The hero is a rounded cube. Each editor pick sits on one face; moving to the next
  pick turns the cube a quarter turn. Four faces are always rendered (the one in front,
  one either side and the back), so a jump of two picks still turns through real content.
*/
/** The billboard still: the programme's key visual when it has one (no text baked in), else the episode thumbnail. */
function Still({ ep, eager }: { ep: Episode; eager?: boolean }) {
  const b = brandOf(ep.show)
  return b ? <img src={b.card} alt="" loading={eager ? 'eager' : 'lazy'} draggable={false} /> : <Thumb id={ep.id} eager={eager} />
}

export default function Hero() {
  const app = useApp()
  const { t, lang } = app
  const [step, setStep] = useState(0)
  const [trailer, setTrailer] = useState(false)
  const [ready, setReady] = useState(false)
  const [muted, setMuted] = useState(true)
  const [visible, setVisible] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const root = useRef<HTMLElement>(null)

  const i = mod(step, N)
  const slide = FEATURED[i]
  const ep = EP[slide.ep]
  const paused = app.intro || !!app.modal || !!app.article || !!app.playing || app.searchQ !== null || !visible
  const turnBy = (d: number) => setStep((s) => s + d)
  const goTo = (k: number) => {
    let d = k - i
    if (d > N / 2) d -= N
    if (d < -N / 2) d += N
    if (d) turnBy(d)
  }

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.intersectionRatio > 0.35), { threshold: [0, 0.35, 1] })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    setTrailer(false)
    setReady(false)
    setElapsed(0)
  }, [step])
  useEffect(() => {
    if (paused) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      setElapsed((e) => e + (now - last))
      last = now
    }, 100)
    return () => clearInterval(id)
  }, [paused])
  useEffect(() => {
    if (elapsed >= TRAILER_DELAY && !trailer) setTrailer(true)
    if (elapsed >= SLIDE_MS && muted) turnBy(1)
  }, [elapsed, trailer, muted])

  const showTrailer = trailer && !paused && app.autoplay
  // on wide screens the billboard is a dark band with the text over the video, in the light theme too
  const wide = useMedia('(min-width: 901px)')
  const pr = app.progress[ep.id]
  const front = mod(step, 4)

  return (
    <section className={`hero ${wide ? 'theme-dark' : ''} ${showTrailer && ready ? 'is-playing' : ''}`} ref={root} aria-roledescription="carousel">
      <div className="hero-frame">
        <div className={`hero-stage ${step === 0 ? '' : mod(step, 2) ? 'turn-a' : 'turn-b'}`}>
          <div className="cube" style={{ transform: `translateZ(-50cqw) rotateY(${-90 * step}deg)` }}>
            {[0, 1, 2, 3].map((f) => {
              const off = mod(f - front + 2, 4) - 2 // -2..1 relative to the face in front
              const fe = EP[FEATURED[mod(i + off, N)].ep]
              return (
                <div key={f} className={`cube-face ${off === 0 ? 'is-front' : ''}`} style={{ transform: `rotateY(${90 * f}deg) translateZ(50cqw)` }} aria-hidden={off !== 0}>
                  <Still ep={fe} eager={Math.abs(off) <= 1} />
                  {off === 0 && showTrailer && (
                    <div className={`face-trailer ${ready ? 'on' : ''}`}>
                      <Trailer id={fe.id} start={slide.start} muted={muted} onReady={() => setReady(true)} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="hero-copy" key={'c' + ep.id} style={{ '--in': step === 0 ? '0s' : '0.5s' } as React.CSSProperties}>
          <span className="hero-badges">
            {isNew(ep.date) && <span className="badge badge-new">{t.newBadge}</span>}
            <span className="badge badge-label">{ep.show.kind}</span>
          </span>
          <h1 className="hero-title">
            <ShowMark show={ep.show} className="hero-mark" ink={!wide && app.theme === 'light'} />
          </h1>
          <p className="hero-ep">
            {ep.title}
            {ep.date && ep.show.id !== 'whats-up' && <span className="hero-date">{fmtDate(ep.date, lang)}</span>}
          </p>
          <p className="hero-tagline">{slide.tagline}</p>
          <div className="hero-actions">
            <button className="btn btn-play" onClick={() => app.play(ep)}>
              {Icon.play}
              {pr && pr.t > 10 ? t.resume : t.play}
            </button>
            <button className="discover" onClick={() => app.openShow(ep.show, ep)}>
              {/* a small cube that turns the same way as the billboard */}
              <span className="discover-cube" aria-hidden="true">
                <i>
                  <span>{Icon.chevron}</span>
                  <span>{Icon.chevron}</span>
                </i>
              </span>
              <span className="discover-text">
                <b>{t.discover}</b>
                <span>{t.epCount(ep.show.total ?? ep.show.eps.length)}</span>
              </span>
            </button>
          </div>
        </div>

        {showTrailer && ready && (
          <button ref={lens} className="round stage-sound" onClick={() => setMuted((m) => !m)} aria-label={muted ? t.mute : t.unmute} title={muted ? t.mute : t.unmute}>
            {muted ? Icon.soundOff : Icon.soundOn}
          </button>
        )}

        <div className="hero-picks" role="tablist" aria-label={t.startHere}>
          {FEATURED.map((f, k) => (
            <button key={f.ep} role="tab" aria-selected={k === i} className={`pick ${k === i ? 'on' : ''}`} onClick={() => goTo(k)} title={EP[f.ep].show.title}>
              <Still ep={EP[f.ep]} eager />
              <span className="pick-bar">
                <i style={{ '--p': k === i ? Math.min(1, elapsed / SLIDE_MS) : 0 } as React.CSSProperties} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
