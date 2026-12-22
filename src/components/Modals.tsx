import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ARTICLES, EP, SHOWS, fmtDate, fullImg, isNew, relatedArticles, type Article } from '../data/catalog'
import { lockScroll, unlockScroll, useApp } from '../store'
import { PosterFront } from './Cards'
import { Icon, Img, Thumb } from './Media'

function Overlay({ children, onClose, className = '' }: { children: ReactNode; onClose: () => void; className?: string }) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    panel.current?.focus({ preventScroll: true })
    const on = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('.player') && close.current()
    addEventListener('keydown', on)
    lockScroll()
    return () => {
      removeEventListener('keydown', on)
      unlockScroll()
      prev?.focus?.({ preventScroll: true })
    }
  }, [])
  return (
    <div className={`overlay ${className}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" tabIndex={-1} ref={panel}>
        {children}
      </div>
    </div>
  )
}

/* ---------- programme page: swings in from the side like a face of the billboard's cube ---------- */

type Tab = 'episodes' | 'read' | 'related'

export function ShowPanel() {
  const app = useApp()
  const { t, lang } = app
  const { show, focus } = app.modal!
  const seasons = useMemo(() => [...new Set(show.eps.filter((e) => e.show === show).map((e) => e.s).filter(Boolean))] as string[], [show])
  const [season, setSeason] = useState<string | null>(focus?.s ?? seasons[0] ?? null)
  const [tab, setTab] = useState<Tab>('episodes')
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSeason(focus?.s ?? seasons[0] ?? null)
    setTab('episodes')
    top.current?.closest('.modal')?.scrollTo({ top: 0 })
  }, [show, focus, seasons])

  const lead = focus ?? (show.id === 'whats-up' ? show.eps[show.eps.length - 1] : show.eps[0])
  const listKey = 'show:' + show.id
  const inList = app.list.includes(listKey)
  const pr = app.progress[lead.id]
  const guests = focus ? focus.guests : [...new Set(show.eps.flatMap((e) => e.guests))]
  const text = focus?.desc || show.blurb

  const eps = show.eps.filter((e) => !season || e.s === season || e.show !== show)
  const ordered = show.id === 'whats-up' ? [...eps].reverse() : eps
  const reads = relatedArticles(show, 6)
  const related = SHOWS.filter((s) => s.id !== show.id).sort((a, b) => (a.kind === show.kind ? -1 : 0) - (b.kind === show.kind ? -1 : 0)).slice(0, 6)
  const tabs: [Tab, string][] = [['episodes', t.episodes], ...(reads.length ? ([['read', t.toRead]] as [Tab, string][]) : []), ['related', t.relatedShows]]

  return (
    <Overlay onClose={app.closeModal} className="is-side">
      <div className="sp-bar" ref={top}>
        <button className="round" onClick={app.closeModal} aria-label={t.close}>
          {Icon.close}
        </button>
      </div>

      <header className="sp-head">
        <div className="sp-poster tile is-tall theme-dark" aria-hidden="true">
          <div className="tile-media">
            <PosterFront show={show} thumbId={lead.id} />
          </div>
        </div>
        <div className="sp-main">
          <h2 className={(focus?.title ?? show.title).length > 34 ? 'is-long' : ''}>{focus?.title ?? show.title}</h2>
          <div className="meta">
            {isNew(lead.date) && <span className="badge badge-new">{t.newBadge}</span>}
            {focus && <span className="show-name">{show.title}</span>}
            <span>{show.kind}</span>
            {focus?.date ? <span>{fmtDate(focus.date, lang)}</span> : <span>{t.epCount(show.total ?? show.eps.length)}</span>}
          </div>
          <div className="sp-actions">
            <button className="btn btn-play" onClick={() => app.play(lead)}>
              {Icon.play}
              {pr && pr.t > 10 ? t.resume : t.play}
            </button>
            <button className={`round ${inList ? 'round-solid' : ''}`} aria-pressed={inList} onClick={() => app.toggleList(listKey)} aria-label={inList ? t.removeList : t.addList} title={inList ? t.removeList : t.addList}>
              {Icon.bookmark}
            </button>
          </div>
        </div>
      </header>

      <div className="sp-about">
        <p>{text.length > 420 ? text.slice(0, 420) + '…' : text}</p>
        {(show.host || guests.length > 0) && (
          <dl>
            {show.host && (
              <div>
                <dt>{t.host}</dt>
                <dd>{show.host}</dd>
              </div>
            )}
            {guests.length > 0 && (
              <div>
                <dt>{t.with}</dt>
                <dd>{guests.slice(0, 8).join(', ')}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <div className="sp-tabs seg" role="tablist" aria-label={show.title}>
        {tabs.map(([k, label]) => (
          <button key={k} id={'sp-tab-' + k} role="tab" aria-selected={tab === k} aria-controls="sp-list" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      <div className="sp-list" id="sp-list" role="tabpanel" aria-labelledby={'sp-tab-' + tab}>
        {tab === 'episodes' && (
          <>
            {seasons.length > 1 && (
              <div className="sp-seasons" role="group" aria-label={t.season}>
                {seasons.map((s) => (
                  <button key={s} aria-pressed={season === s} onClick={() => setSeason(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <ul className="sp-grid">
              {ordered.map((e) => {
                const p = app.progress[e.id]
                const pct = p && p.d ? Math.min(100, (p.t / p.d) * 100) : 0
                return (
                  <li key={e.id} className={focus?.id === e.id ? 'is-focus' : ''}>
                    <button className="sp-item" onClick={() => app.play(e)}>
                      <span className="sp-img">
                        <Thumb id={e.id} />
                        <span className="sp-play">{Icon.play}</span>
                        {pct > 0 && (
                          <span className="progress">
                            <i style={{ width: pct + '%' }} />
                          </span>
                        )}
                      </span>
                      <b className="clamp3">{e.title}</b>
                      {/* What's Up titles already are the month */}
                      {show.id !== 'whats-up' && (
                        <span className="sp-note">{e.show !== show ? e.show.title : e.guests.length > 0 ? `${t.with} ${e.guests.join(', ')}` : e.date ? fmtDate(e.date, lang) : `${t.episode} ${e.n}`}</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}

        {tab === 'read' && (
          <ul className="sp-grid">
            {reads.map((a) => (
              <li key={a.id}>
                <button className="sp-item" onClick={() => app.openArticle(a)}>
                  <span className="sp-img">
                    <Img src={a.img} fallback={fullImg(a.img)} alt="" />
                  </span>
                  <b className="clamp3">{a.cardTitle}</b>
                  <span className="sp-note">{a.series ?? a.topic}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {tab === 'related' && (
          <ul className="sp-grid is-posters">
            {related.map((s) => (
              <li key={s.id}>
                <button className="tile is-tall theme-dark" onClick={() => app.openShow(s)} aria-label={s.title}>
                  <span className="tile-media">
                    <PosterFront show={s} thumbId={s.eps[0].id} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Overlay>
  )
}

/* ---------- article reader ----------------------------------------------- */

export function ArticleModal() {
  const app = useApp()
  const { t, lang } = app
  const a = app.article!
  const film = a.video ? EP[a.video] : null
  const related = ARTICLES.filter((x) => x.id !== a.id && (x.topic === a.topic || (a.series && x.series === a.series))).slice(0, 3)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // braces matter: scrollTo returns a promise in current Chrome, and React would take it for a cleanup
    ref.current?.closest('.overlay')?.scrollTo({ top: 0 })
  }, [a])

  return (
    <Overlay onClose={app.closeModal} className="is-paper">
      <div className="paper" ref={ref}>
        <button className="m-close round on-paper" onClick={app.closeModal} aria-label={t.close}>
          {Icon.close}
        </button>
        <div className="paper-img">
          <Img src={fullImg(a.img)} fallback={a.img} alt="" />
        </div>
        <div className="paper-body">
          <div className="paper-kicker">
            <span>{a.series ?? a.topic}</span>
            <time dateTime={a.date}>{fmtDate(a.date, lang)}</time>
          </div>
          <h2 className="paper-title">
            {a.title}
          </h2>
          <p className="paper-lede">
            {a.excerpt}
          </p>
          <div className="paper-actions">
            <a className="btn btn-dark" href={a.link} target="_blank" rel="noreferrer">
              {t.readOn}
              {Icon.external}
            </a>
            {film && (
              <button className="btn btn-outline" onClick={() => app.play(film)}>
                {Icon.play}
                {t.watchFilm}
              </button>
            )}
          </div>
          <p className="paper-note">Prototype: at launch the full article text comes from the CMS here, as real web text.</p>
        </div>
        {related.length > 0 && (
          <div className="paper-related">
            {related.map((r) => (
              <RelatedStory key={r.id} a={r} />
            ))}
          </div>
        )}
      </div>
    </Overlay>
  )
}

function RelatedStory({ a }: { a: Article }) {
  const app = useApp()
  return (
    <button className="related" onClick={() => app.openArticle(a)}>
      <span className="related-img">
        <Img src={a.img} fallback={fullImg(a.img)} alt="" />
      </span>
      <span className="related-topic">{a.series ?? a.topic}</span>
      <b>{a.cardTitle}</b>
    </button>
  )
}
