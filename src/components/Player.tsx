import { useEffect, useRef } from 'react'
import { lockScroll, unlockScroll, useApp } from '../store'
import { Icon } from './Media'

/** Full-screen player. The YouTube embed reports its position, so "Continue watching" knows where you stopped. */
export default function Player() {
  const app = useApp()
  const { t } = app
  const ep = app.playing!
  const frame = useRef<HTMLIFrameElement>(null)
  const pos = useRef({ t: 0, d: 0 })
  const save = useRef(app.saveProgress)
  save.current = app.saveProgress
  const close = useRef(() => app.play(null))
  close.current = () => app.play(null)
  const resumeAt = Math.floor(app.progress[ep.id]?.t ?? 0)
  const startAt = useRef<Record<string, number>>({})
  if (startAt.current[ep.id] === undefined) startAt.current[ep.id] = resumeAt > 0 && app.progress[ep.id]?.d && resumeAt / app.progress[ep.id].d > 0.95 ? 0 : resumeAt

  const list = ep.show.eps
  const idx = list.indexOf(ep)
  const next = ep.show.id === 'whats-up' ? list[idx - 1] : list[idx + 1]

  useEffect(() => {
    pos.current = { t: 0, d: 0 }
    const onMsg = (e: MessageEvent) => {
      if (!/youtube/.test(e.origin) || typeof e.data !== 'string') return
      try {
        const info = JSON.parse(e.data).info || {}
        if (typeof info.currentTime === 'number') pos.current.t = info.currentTime
        if (typeof info.duration === 'number' && info.duration > 0) pos.current.d = info.duration
      } catch {
        /* not a player message */
      }
    }
    addEventListener('message', onMsg)
    const id = setInterval(() => pos.current.t > 3 && save.current(ep.id, pos.current.t, pos.current.d), 4000)
    return () => {
      removeEventListener('message', onMsg)
      clearInterval(id)
      if (pos.current.t > 3) save.current(ep.id, pos.current.t, pos.current.d)
    }
  }, [ep])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    addEventListener('keydown', onKey)
    lockScroll()
    return () => {
      removeEventListener('keydown', onKey)
      unlockScroll()
    }
  }, [])

  const src =
    `https://www.youtube-nocookie.com/embed/${ep.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1` +
    `&start=${startAt.current[ep.id]}&origin=${encodeURIComponent(location.origin)}&hl=${app.lang}`

  return (
    <div className="player theme-dark" role="dialog" aria-modal="true" aria-label={ep.title}>
      <div className="player-top">
        <button className="player-back" onClick={() => close.current()} aria-label={t.backToBrowse} title={t.backToBrowse}>
          {Icon.back}
        </button>
        <div className="player-title">
          <span className="show-name">{ep.show.title}</span>
          <b>{ep.title}</b>
        </div>
        {next && (
          <button className="player-next" onClick={() => app.play(next)}>
            <span>{t.nextEpisode}</span>
            <b>{next.title}</b>
          </button>
        )}
      </div>
      <iframe
        key={ep.id}
        ref={frame}
        title={ep.title}
        src={src}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        onLoad={() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'tou', channel: 'widget' }), '*')}
      />
    </div>
  )
}
