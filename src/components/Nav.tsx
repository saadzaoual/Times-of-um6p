import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Lang } from '../i18n'
import { drawReplay, play, REPLAY_S } from '../logoMotion'
import { useApp } from '../store'
import { lens } from '../liquid'
import { Icon, useMedia } from './Media'

/** The official Times of UM6P logo: white with the red « of » on dark, ink on the light theme. */
export function Logo({ className = '' }: { className?: string }) {
  const { theme } = useApp()
  return <img className={`logo ${className}`} src={`/brand/logos/times-of-um6p_color-${theme === 'light' ? 'light' : 'dark'}.svg`} alt="Times of UM6P" draggable={false} />
}

/** Seconds between two replays of the nav logo's animation */
const REPLAY_EVERY_S = 20
/** The canvas is this much larger than the logo on each side, so outlines are not cut (px) */
const PAD = 3

/** The nav logo. Now and then it redraws itself; the rest of the time it is the plain SVG.
    It stays still during the intro, in a sheet or the player, in a hidden tab, and for
    people who ask for reduced motion. */
function NavLogo() {
  const app = useApp()
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const calm = !reduced && !app.intro && !app.modal && !app.article && !app.playing
  const [moving, setMoving] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!calm) return
    const id = setInterval(() => !document.hidden && setMoving(true), REPLAY_EVERY_S * 1000)
    return () => {
      clearInterval(id)
      setMoving(false)
    }
  }, [calm])

  useLayoutEffect(() => {
    if (!moving) return
    const c = canvas.current!
    return play(c, REPLAY_S, (ctx, W, H, t) => drawReplay(ctx, W, H, t, getComputedStyle(c).color, PAD), () => setMoving(false))
  }, [moving])

  return (
    <span className={`logo-live ${moving ? 'is-moving' : ''}`}>
      <Logo />
      {moving && <canvas ref={canvas} aria-hidden="true" />}
    </span>
  )
}

const LANGS: { k: Lang; label: string; name: string }[] = [
  { k: 'en', label: 'EN', name: 'English' },
  { k: 'fr', label: 'FR', name: 'Français' },
]

export default function Nav() {
  const app = useApp()
  const { t } = app
  const [solid, setSolid] = useState(false)
  const [menu, setMenu] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const searching = app.searchQ !== null

  useEffect(() => {
    const on = () => setSolid(scrollY > 8)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        app.setSearchQ(app.searchQ ?? '')
        setTimeout(() => input.current?.focus(), 0)
      }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [app])

  return (
    <header className={`nav ${solid || searching ? 'is-scrolled' : ''}`}>
      <a href="#/" className="nav-logo" onClick={(e) => { e.preventDefault(); app.go('home') }}>
        <NavLogo />
      </a>

      {/* the only navigation for now: the prototype is the home page, in Watch, Shorts or Read */}
      <div ref={lens} className={`mode-switch is-${app.mode}`} role="tablist" aria-label={t.modeSwitch}>
        <span className="mode-thumb" aria-hidden="true" />
        <button role="tab" aria-selected={app.mode === 'watch'} onClick={() => app.switchMode('watch')}>
          {Icon.play}
          {t.watch}
        </button>
        <button role="tab" aria-selected={app.mode === 'shorts'} onClick={() => app.switchMode('shorts')}>
          {Icon.shorts}
          {t.shorts}
        </button>
        <button role="tab" aria-selected={app.mode === 'read'} onClick={() => app.switchMode('read')}>
          {Icon.read}
          {t.readMode}
        </button>
      </div>

      <div className="nav-tools">
        <div className={`search-box ${searching ? 'open' : ''}`}>
          <button
            className="icon-btn"
            aria-label={t.search}
            onClick={() => {
              if (!searching) app.setSearchQ('')
              setTimeout(() => input.current?.focus(), 0)
            }}
          >
            {Icon.search}
          </button>
          <input
            ref={input}
            value={app.searchQ ?? ''}
            placeholder={t.searchPh}
            aria-label={t.search}
            tabIndex={searching ? 0 : -1}
            onChange={(e) => app.setSearchQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && app.setSearchQ(null)}
            onBlur={(e) => !e.target.value && app.setSearchQ(null)}
          />
          {searching && (
            <button className="icon-btn small" aria-label={t.close} onMouseDown={(e) => e.preventDefault()} onClick={() => app.setSearchQ(null)}>
              {Icon.close}
            </button>
          )}
        </div>

        <button role="switch" aria-checked={app.theme === 'light'} aria-label={t.lightMode} className="theme-switch" onClick={() => app.setTheme(app.theme === 'light' ? 'dark' : 'light')}>
          <span className="theme-thumb" aria-hidden="true" />
          {Icon.moon}
          {Icon.sun}
        </button>

        <div className={`lang is-${app.lang}`} role="group" aria-label="Language">
          <span className="lang-thumb" aria-hidden="true" />
          {LANGS.map((l) => (
            <button key={l.k} className={app.lang === l.k ? 'on' : ''} onClick={() => app.setLang(l.k)} lang={l.k} title={l.name} aria-pressed={app.lang === l.k}>
              {l.label}
            </button>
          ))}
        </div>

        <div className="profile">
          <button className="avatar" aria-label="Profile menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <span>U</span>
          </button>
          {menu && (
            <div className="profile-menu" onMouseLeave={() => setMenu(false)}>
              <button
                onClick={() => {
                  setMenu(false)
                  app.go('list')
                }}
              >
                {Icon.plus}
                {t.myList}
              </button>
              <button
                onClick={() => {
                  setMenu(false)
                  app.go('settings')
                }}
              >
                {Icon.settings}
                {t.settings}
              </button>
              <button
                onClick={() => {
                  setMenu(false)
                  app.playIntro()
                }}
              >
                {Icon.play}
                {t.replayIntro}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
