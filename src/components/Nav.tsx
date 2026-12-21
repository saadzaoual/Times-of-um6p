import { useEffect, useRef, useState } from 'react'
import type { Lang } from '../i18n'
import { useApp } from '../store'
import { Icon } from './Media'

/** The official Times of UM6P logo: white with the red « of » on dark, ink on the light theme. */
export function Logo({ className = '' }: { className?: string }) {
  const { theme } = useApp()
  return <img className={`logo ${className}`} src={`/brand/logos/times-of-um6p_color-${theme === 'light' ? 'light' : 'dark'}.svg`} alt="Times of UM6P" draggable={false} />
}

const LANGS: { k: Lang; label: string; name: string }[] = [
  { k: 'en', label: 'EN', name: 'English' },
  { k: 'fr', label: 'FR', name: 'Français' },
  { k: 'ar', label: 'ع', name: 'العربية' },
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
        <Logo />
      </a>

      {/* the only navigation for now: the prototype is the home page, in Watch or Read */}
      <div className={`mode-switch is-${app.mode}`} role="tablist" aria-label={t.modeSwitch}>
        <span className="mode-thumb" aria-hidden="true" />
        <button role="tab" aria-selected={app.mode === 'watch'} onClick={() => app.switchMode('watch')}>
          {Icon.play}
          {t.watch}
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

        <div className="lang" role="group" aria-label="Language">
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
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
