import type { ReactNode } from 'react'
import { brandOf, fmtDate, fullImg, isNew, type Article, type Episode, type Original, type Show } from '../data/catalog'
import { useApp } from '../store'
import { Icon, Img, Thumb } from './Media'

/*
  Cards follow the brand guidelines (08 · Composants web): a 16:9 or 2:3 picture with
  4px corners. On hover, after 250 ms so a passing mouse does nothing, the card grows to
  1.08 and an action panel rises over its lower part. Keyboard focus gets the same state.
  On touch screens the card stays still and a tap opens the details.
*/
function Tile({ shape = 'wide', label, onOpen, front, panel }: { shape?: 'wide' | 'tall'; label: string; onOpen?: () => void; front: ReactNode; panel: ReactNode }) {
  return (
    <div className={`tile theme-dark is-${shape}`}>
      {onOpen ? (
        <button className="tile-media" onClick={onOpen} aria-label={label}>
          {front}
        </button>
      ) : (
        <div className="tile-media" role="img" aria-label={label}>
          {front}
        </div>
      )}
      <div className="tile-panel">{panel}</div>
    </div>
  )
}

/** A programme's official logo, or its name set in heavy Poppins when it has none. */
export function ShowMark({ show, className = '' }: { show: Show; className?: string }) {
  const b = brandOf(show)
  if (b) return <img className={`show-logo ${className}`} src={b.logo} alt={show.title} draggable={false} />
  return <span className={`show-wordmark ${className} ${show.title.length > 14 ? 'is-long' : ''}`}>{show.title}</span>
}

function ListButton({ k }: { k: string }) {
  const app = useApp()
  const inList = app.list.includes(k)
  return (
    <button className="round small" onClick={() => app.toggleList(k)} aria-label={inList ? app.t.removeList : app.t.addList} title={inList ? app.t.removeList : app.t.addList}>
      {inList ? Icon.check : Icon.plus}
    </button>
  )
}

function PlayButton({ ep }: { ep: Episode }) {
  const app = useApp()
  return (
    <button className="round small round-solid" onClick={() => app.play(ep)} aria-label={app.t.play} title={app.t.play}>
      {Icon.play}
    </button>
  )
}

function MoreButton({ onOpen }: { onOpen: () => void }) {
  const { t } = useApp()
  return (
    <button className="round small push" onClick={onOpen} aria-label={t.moreInfo} title={t.moreInfo}>
      {Icon.down}
    </button>
  )
}

function Progress({ id }: { id: string }) {
  const p = useApp().progress[id]
  const pct = p && p.d ? Math.min(100, (p.t / p.d) * 100) : 0
  if (!pct) return null
  return (
    <span className="progress" aria-hidden="true">
      <i style={{ width: pct + '%' }} />
    </span>
  )
}

export function EpCard({ ep, showShow = true }: { ep: Episode; showShow?: boolean }) {
  const app = useApp()
  const { t, lang } = app
  const open = () => app.openShow(ep.show, ep)
  return (
    <article className="card">
      <Tile
        label={`${ep.show.title}: ${ep.title}`}
        onOpen={open}
        front={
          <>
            <Thumb id={ep.id} />
            {isNew(ep.date) && <span className="badge badge-new">{t.newBadge}</span>}
            <Progress id={ep.id} />
          </>
        }
        panel={
          <>
            <span className="panel-actions">
              <PlayButton ep={ep} />
              <ListButton k={'ep:' + ep.id} />
              <MoreButton onOpen={open} />
            </span>
            <span className="panel-meta">
              <span className="panel-show">{ep.show.title}</span>
              {ep.date && <span>{fmtDate(ep.date, lang)}</span>}
            </span>
          </>
        }
      />
      <div className="card-cap">
        {showShow && <span className="cap-show">{ep.show.title}</span>}
        <span className="cap-title clamp2">{ep.title}</span>
      </div>
    </article>
  )
}

/** Times Originals: the brand's signature programmes, logo over the key visual. */
export function OriginalCard({ o }: { o: Original }) {
  const app = useApp()
  const { t } = app
  const latest = o.show ? (o.show.id === 'whats-up' ? o.show.eps[o.show.eps.length - 1] : o.show.eps[0]) : null
  const open = o.show ? () => app.openShow(o.show!) : undefined
  return (
    <article className="card card-original">
      <Tile
        label={o.show ? o.name : `${o.name}: ${t.comingSoon}`}
        onOpen={open}
        front={
          <>
            <img className="tile-art" src={o.card} alt="" loading="lazy" draggable={false} />
            <span className="tile-shade" />
            {latest && isNew(latest.date) && <span className="badge badge-new">{t.newBadge}</span>}
            {!o.show && <span className="badge badge-soon">{t.comingSoon}</span>}
            <img className="tile-logo" src={o.logo} alt="" draggable={false} />
          </>
        }
        panel={
          <>
            {latest && open && (
              <span className="panel-actions">
                <PlayButton ep={latest} />
                <ListButton k={'show:' + o.id} />
                <MoreButton onOpen={open} />
              </span>
            )}
            <span className="panel-meta">
              <span className="panel-show">{o.kind}</span>
              {o.show && <span>{t.epCount(o.show.total ?? o.show.eps.length)}</span>}
            </span>
            <span className="panel-text clamp2">{o.blurb}</span>
          </>
        }
      />
    </article>
  )
}

function PosterFront({ show, thumbId }: { show: Show; thumbId: string }) {
  const b = brandOf(show)
  return (
    <>
      {b ? <img className="tile-art" src={b.poster} alt="" loading="lazy" draggable={false} /> : <Thumb id={thumbId} />}
      <span className="poster-shade" />
      <ShowMark show={show} className="poster-mark" />
    </>
  )
}

export function PosterCard({ show }: { show: Show }) {
  const app = useApp()
  const { t } = app
  const open = () => app.openShow(show)
  return (
    <article className="card card-poster">
      <Tile
        shape="tall"
        label={show.title}
        onOpen={open}
        front={<PosterFront show={show} thumbId={show.eps[0].id} />}
        panel={
          <>
            <span className="panel-actions">
              <PlayButton ep={show.eps[0]} />
              <ListButton k={'show:' + show.id} />
              <MoreButton onOpen={open} />
            </span>
            <span className="panel-meta">
              <span className="panel-show">{show.kind}</span>
              <span>{t.epCount(show.total ?? show.eps.length)}</span>
            </span>
          </>
        }
      />
    </article>
  )
}

/** Top 10: a large outlined Playfair numeral behind a 2:3 poster. */
export function RankCard({ ep, rank }: { ep: Episode; rank: number }) {
  const app = useApp()
  const open = () => app.openShow(ep.show, ep)
  return (
    <article className="card card-rank">
      <span className={`rank-num ${rank > 9 ? 'is-wide' : ''}`} aria-hidden="true">
        {rank}
      </span>
      <Tile
        shape="tall"
        label={`${rank}. ${ep.show.title}: ${ep.title}`}
        onOpen={open}
        front={<PosterFront show={ep.show} thumbId={ep.id} />}
        panel={
          <>
            <span className="panel-actions">
              <PlayButton ep={ep} />
              <ListButton k={'ep:' + ep.id} />
              <MoreButton onOpen={open} />
            </span>
            <span className="panel-text clamp3">{ep.title}</span>
          </>
        }
      />
    </article>
  )
}

export function ArticleCard({ a }: { a: Article }) {
  const app = useApp()
  const { t, lang } = app
  const open = () => app.openArticle(a)
  return (
    <article className="card">
      <Tile
        label={a.cardTitle}
        onOpen={open}
        front={
          <>
            <Img src={a.img} fallback={fullImg(a.img)} alt="" />
            <span className="read-tag">
              {Icon.read}
              {a.series ?? t.read}
            </span>
          </>
        }
        panel={
          <>
            <span className="panel-actions">
              <button className="btn btn-small btn-play" onClick={open}>
                {Icon.read}
                {t.read}
              </button>
            </span>
            <span className="panel-meta">
              <span className="panel-show">{a.topic}</span>
              <span>{fmtDate(a.date, lang)}</span>
            </span>
          </>
        }
      />
      <div className="card-cap">
        <span className="cap-show">{a.topic}</span>
        <span className="cap-title clamp2">{a.cardTitle}</span>
      </div>
    </article>
  )
}
