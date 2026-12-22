import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ARTICLES, EP, SHOWS, brandOf, fmtDate, fullImg, isNew, relatedArticles, type Article, type Show } from '../data/catalog'
import { lockScroll, unlockScroll, useApp } from '../store'
import { ShowMark } from './Cards'
import { Icon, Img, Thumb, Trailer } from './Media'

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

/* ---------- show / episode details -------------------------------------- */

export function ShowModal() {
  const app = useApp()
  const { t, lang } = app
  const { show, focus } = app.modal!
  const seasons = useMemo(() => [...new Set(show.eps.filter((e) => e.show === show).map((e) => e.s).filter(Boolean))] as string[], [show])
  const [season, setSeason] = useState<string | null>(focus?.s ?? seasons[0] ?? null)
  const [trailer, setTrailer] = useState(false)
  const [muted, setMuted] = useState(true)
  const lead = focus ?? (show.id === 'whats-up' ? show.eps[show.eps.length - 1] : show.eps[0])
  const listKey = 'show:' + show.id
  const inList = app.list.includes(listKey)
  const pr = app.progress[lead.id]
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setTrailer(false)
    setSeason(focus?.s ?? seasons[0] ?? null)
    const id = setTimeout(() => setTrailer(true), 1400)
    body.current?.closest('.overlay')?.scrollTo({ top: 0 })
    return () => clearTimeout(id)
  }, [show, focus, seasons])

  const eps = show.eps.filter((e) => !season || e.s === season || e.show !== show)
  const ordered = show.id === 'whats-up' ? [...eps].reverse() : eps
  const guests = [...new Set(show.eps.flatMap((e) => e.guests))]
  const others = SHOWS.filter((s) => s.id !== show.id).sort((a, b) => (a.kind === show.kind ? -1 : 0) - (b.kind === show.kind ? -1 : 0)).slice(0, 6)
  const reads = relatedArticles(show, 3)

  return (
    <Overlay onClose={app.closeModal}>
      <div className="m-hero theme-dark">
        {brandOf(show) ? <img src={brandOf(show)!.card} alt="" draggable={false} /> : <Thumb id={lead.id} eager />}
        {trailer && app.autoplay && <Trailer id={lead.id} start={20} muted={muted} />}
        <div className="m-hero-shade" />
        <button className="m-close round" onClick={app.closeModal} aria-label={t.close}>
          {Icon.close}
        </button>
        <div className="m-hero-copy">
          <span className="badge badge-label">{show.kind}</span>
          <h2 className="m-title">
            <ShowMark show={show} className="m-mark" />
          </h2>
          <div className="m-actions">
            <button className="btn btn-play" onClick={() => app.play(lead)}>
              {Icon.play}
              {pr && pr.t > 10 ? t.resume : t.play}
              {focus && <span className="btn-sub">{t.episode} {lead.n}</span>}
            </button>
            <button className="round" onClick={() => app.toggleList(listKey)} aria-label={inList ? t.removeList : t.addList} title={inList ? t.removeList : t.addList}>
              {inList ? Icon.check : Icon.plus}
            </button>
            {trailer && app.autoplay && (
              <button className="round push" onClick={() => setMuted((m) => !m)} aria-label={muted ? t.mute : t.unmute}>
                {muted ? Icon.soundOff : Icon.soundOn}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="m-body" ref={body}>
        <div className="m-info">
          <div>
            <div className="meta">
              {isNew(lead.date) && <span className="badge badge-new">{t.newBadge}</span>}
              <span>{t.epCount(show.total ?? show.eps.length)}</span>
              {lead.date && <span>{fmtDate(lead.date, lang)}</span>}
            </div>
            {focus && <h3 className="m-focus">{focus.title}</h3>}
            <p className="m-blurb">{focus?.desc ? focus.desc.slice(0, 420) + (focus.desc.length > 420 ? '…' : '') : show.blurb}</p>
          </div>
          <dl className="m-credits">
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
        </div>

        <div className="m-section-head">
          <h3>{t.episodes}</h3>
          {seasons.length > 1 && (
            <select value={season ?? ''} onChange={(e) => setSeason(e.target.value)} aria-label={t.season}>
              {seasons.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>
        <ol className="ep-list">
          {ordered.map((e) => {
            const p = app.progress[e.id]
            const pct = p && p.d ? Math.min(100, (p.t / p.d) * 100) : 0
            return (
              <li key={e.id} className={focus?.id === e.id ? 'is-focus' : ''}>
                <button onClick={() => app.play(e)}>
                  <span className="ep-n">{e.show === show ? e.n : '·'}</span>
                  <span className="ep-thumb">
                    <Thumb id={e.id} />
                    <span className="ep-play">{Icon.play}</span>
                    {pct > 0 && (
                      <span className="progress">
                        <i style={{ width: pct + '%' }} />
                      </span>
                    )}
                  </span>
                  <span className="ep-text">
                    <span className="ep-title">{e.title}</span>
                    <span className="ep-meta">
                      {e.show !== show && <span className="show-name">{e.show.title}</span>}
                      {e.guests.length > 0 && <span>{t.with} {e.guests.join(', ')}</span>}
                      {e.date && <span>{fmtDate(e.date, lang)}</span>}
                    </span>
                    {e.desc && <span className="ep-desc clamp2">{e.desc}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {reads.length > 0 && (
          <>
            <div className="m-section-head">
              <h3>{t.readMoreTopic}</h3>
            </div>
            <div className="m-grid">
              {reads.map((a) => (
                <button key={a.id} className="m-tile" onClick={() => app.openArticle(a)}>
                  <span className="m-tile-img">
                    <Img src={a.img} fallback={fullImg(a.img)} alt="" />
                  </span>
                  <span className="m-tile-text">
                    <span className="show-name">{a.series ?? a.topic}</span>
                    <b>{a.cardTitle}</b>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="m-section-head">
          <h3>{t.moreLikeThis}</h3>
        </div>
        <div className="m-grid">
          {others.map((s) => (
            <MoreTile key={s.id} s={s} />
          ))}
        </div>
      </div>
    </Overlay>
  )
}

function MoreTile({ s }: { s: Show }) {
  const app = useApp()
  const key = 'show:' + s.id
  const inList = app.list.includes(key)
  return (
    <div className="m-tile">
      <button className="m-tile-img" onClick={() => app.openShow(s)} aria-label={s.title}>
        <Thumb id={s.eps[0].id} />
        <span className="m-tile-name">{s.title}</span>
      </button>
      <span className="m-tile-text">
        <span className="m-tile-row">
          <span className="show-name">{s.kind}</span>
          <button className="round small" onClick={() => app.toggleList(key)} aria-label={inList ? app.t.removeList : app.t.addList}>
            {inList ? Icon.check : Icon.plus}
          </button>
        </span>
        <span className="clamp3">{s.blurb}</span>
      </span>
    </div>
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
