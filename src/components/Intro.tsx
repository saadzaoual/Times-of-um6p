import { useLayoutEffect, useRef, useState } from 'react'
import { playIntro } from '../logoMotion'
import { useApp } from '../store'

/* The Times of UM6P logo animation (see logoMotion.ts), once per session, then it fades into
   the home page. No video: it is drawn from the logo's vector paths. */
const FADE_MS = 600

export default function Intro() {
  const app = useApp()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [leaving, setLeaving] = useState(false)
  const done = useRef(false)

  const finish = () => {
    if (done.current) return
    done.current = true
    // the page behind is not painted while the logo moves (.intro-on); show it for the fade
    document.body.classList.remove('intro-on')
    setLeaving(true)
    setTimeout(app.closeIntro, FADE_MS)
  }

  useLayoutEffect(() => {
    document.body.classList.add('locked', 'intro-on')
    const stop = playIntro(canvas.current!, matchMedia('(prefers-reduced-motion: reduce)').matches, finish)
    // never keep people waiting, even on a very slow device or in a background tab
    const safety = setTimeout(finish, 6000)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        finish()
      }
    }
    addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('locked', 'intro-on')
      stop()
      clearTimeout(safety)
      removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`intro ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-label="Times of UM6P">
      <canvas ref={canvas} aria-hidden="true" />
      <button className="intro-skip" onClick={finish}>
        {app.t.skipIntro}
      </button>
    </div>
  )
}
