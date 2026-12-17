import { flushSync } from 'react-dom'
import type { Lang } from '../i18n'
import { useApp, type Theme } from '../store'
import { Icon } from './Media'

const LANGS: { k: Lang; name: string }[] = [
  { k: 'en', name: 'English' },
  { k: 'fr', name: 'Français' },
  { k: 'ar', name: 'العربية' },
]

/** A small picture of the home page in each theme, so the choice is visible before it is made. */
function ThemeMock({ theme }: { theme: Theme }) {
  return (
    <span className={`mock mock-${theme}`} aria-hidden="true">
      <span className="mock-bar">
        <i className="mock-logo" />
        <i className="mock-switch">
          <i />
        </i>
        <i className="mock-dot" />
      </span>
      <span className="mock-hero">
        <i className="mock-title" />
        <i className="mock-btn" />
      </span>
      <span className="mock-row">
        <i />
        <i />
        <i />
        <i />
      </span>
    </span>
  )
}

export default function Settings() {
  const app = useApp()
  const { t } = app
  // same rule as the Continue watching row
  const inProgress = Object.values(app.progress).filter((p) => p.t > 10 && (!p.d || p.t / p.d < 0.95)).length

  // cross-fade between themes where the browser supports it
  const pickTheme = (th: Theme) => {
    if (th === app.theme) return
    const run = () => flushSync(() => app.setTheme(th))
    if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) run()
    else document.startViewTransition(run)
  }

  return (
    <div className="page settings">
      <div className="page-head">
        <h1>{t.settings}</h1>
      </div>

      <div className="set-wrap">
        <section className="set-section" aria-labelledby="set-appearance">
          <h2 id="set-appearance">{t.appearance}</h2>
          <div className="set-group">
            <div className="set-row is-stacked">
              <div className="set-label">
                <b>{t.theme}</b>
                <p>{t.themeHint}</p>
              </div>
              <div className="theme-picks" role="radiogroup" aria-label={t.theme}>
                {(['dark', 'light'] as Theme[]).map((th) => {
                  const on = app.theme === th
                  return (
                    <button key={th} role="radio" aria-checked={on} className={`theme-pick ${on ? 'on' : ''}`} onClick={() => pickTheme(th)}>
                      <ThemeMock theme={th} />
                      <span className="theme-name">
                        {th === 'dark' ? t.dark : t.light}
                        {th === 'dark' && <span className="theme-default">{t.byDefault}</span>}
                        <span className="theme-tick">{Icon.check}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="set-section" aria-labelledby="set-language">
          <h2 id="set-language">{t.language}</h2>
          <div className="set-group">
            <div className="set-row">
              <div className="set-label">
                <p>{t.languageHint}</p>
              </div>
              <div className="seg" role="radiogroup" aria-label={t.language}>
                {LANGS.map((l) => (
                  <button key={l.k} role="radio" aria-checked={app.lang === l.k} className={app.lang === l.k ? 'on' : ''} lang={l.k} onClick={() => app.setLang(l.k)}>
                    {l.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="set-section" aria-labelledby="set-playback">
          <h2 id="set-playback">{t.playback}</h2>
          <div className="set-group">
            <div className="set-row">
              <div className="set-label" id="set-autoplay">
                <b>{t.autoplay}</b>
                <p>{t.autoplayHint}</p>
              </div>
              <button role="switch" aria-checked={app.autoplay} aria-labelledby="set-autoplay" className={`toggle ${app.autoplay ? 'on' : ''}`} onClick={() => app.setAutoplay(!app.autoplay)}>
                <i />
              </button>
            </div>
          </div>
        </section>

        <section className="set-section" aria-labelledby="set-activity">
          <h2 id="set-activity">{t.activity}</h2>
          <div className="set-group">
            <div className="set-row">
              <div className="set-label">
                <b>{t.history}</b>
                <p>{t.inProgress(inProgress)}</p>
              </div>
              <button className="btn btn-small btn-ghost" disabled={Object.keys(app.progress).length === 0} onClick={app.clearProgress}>
                {t.clear}
              </button>
            </div>
            <div className="set-row">
              <div className="set-label">
                <b>{t.myList}</b>
                <p>{t.savedCount(app.list.length)}</p>
              </div>
              <button className="btn btn-small btn-ghost" disabled={app.list.length === 0} onClick={app.clearList}>
                {t.clear}
              </button>
            </div>
          </div>
          <p className="set-note">{t.activityHint}</p>
        </section>
      </div>
    </div>
  )
}
