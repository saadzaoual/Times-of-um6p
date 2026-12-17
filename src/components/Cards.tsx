import type { ReactNode } from 'react'
import { fmtDate, fullImg, isNew, type Article, type Episode, type Show } from '../data/catalog'
import { useApp } from '../store'
import { Icon, Img, Thumb } from './Media'

/*
  Every card is a small rounded prism. At rest you see its picture; on hover (or keyboard
  focus) it rolls up a quarter turn and shows its info face, with the actions on it.
  On touch screens it stays still and a tap opens the details.
*/
function Cube({ shape = 'wide', label, onOpen, front, info }: { shape?: 'wide' | 'tall'; label: string; onOpen: () => void; front: ReactNode; info: ReactNode }) {
  return (
    <div className={`cube-card theme-dark is-${shape}`}>
      <div className="cube-roll">
        <button className="face face-front" onClick={onOpen} aria-label={label}>
          {front}
        </button>
        <div className="face face-info">{info}</div>
      </div>
    </div>
  )
}

function InfoBack({ img }: { img: ReactNode }) {
  return (
    <span className="info-back" aria-hidden="true">
      {img}
    </span>
  )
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
      <Cube
        label={`${ep.show.title}: ${ep.title}`}
        onOpen={open}
        front={
          <>
            <Thumb id={ep.id} />
            {isNew(ep.date) && <span className="pill-new">{t.newBadge}</span>}
            <Progress id={ep.id} />
          </>
        }
        info={
          <>
            <InfoBack img={<Thumb id={ep.id} />} />
            <span className="info-top">
              <span className="show-name">{ep.show.title}</span>
              {ep.date && <span className="info-date">{fmtDate(ep.date, lang)}</span>}
            </span>
            <span className="info-title clamp2">{ep.title}</span>
            <span className="info-actions">
              <button className="round small round-solid" onClick={() => app.play(ep)} aria-label={t.play} title={t.play}>
                {Icon.play}
              </button>
              <ListButton k={'ep:' + ep.id} />
              <button className="round small push" onClick={open} aria-label={t.moreInfo} title={t.moreInfo}>
                {Icon.down}
              </button>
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

export function PosterCard({ show, rank }: { show: Show; rank?: number }) {
  const app = useApp()
  const { t } = app
  const open = () => app.openShow(show)
  const long = show.title.length > 14
  return (
    <article className="card card-poster">
      <Cube
        shape="tall"
        label={show.title}
        onOpen={open}
        front={
          <>
            <Thumb id={show.eps[0].id} />
            <span className="poster-shade" />
            {rank && <span className="rank-badge">{rank}</span>}
            <span className="poster-kind">{show.kind}</span>
            <span className={`poster-title ${long ? 'is-long' : ''}`}>{show.title}</span>
          </>
        }
        info={
          <>
            <InfoBack img={<Thumb id={show.eps[0].id} />} />
            <span className="info-top">
              <span className="show-name">{show.kind}</span>
              <span className="info-date">{t.epCount(show.total ?? show.eps.length)}</span>
            </span>
            <span className="info-title">{show.title}</span>
            <span className="info-text clamp5">{show.blurb}</span>
            <span className="info-actions">
              <button className="round small round-solid" onClick={() => app.play(show.eps[0])} aria-label={t.play} title={t.play}>
                {Icon.play}
              </button>
              <ListButton k={'show:' + show.id} />
              <button className="round small push" onClick={open} aria-label={t.moreInfo} title={t.moreInfo}>
                {Icon.down}
              </button>
            </span>
          </>
        }
      />
    </article>
  )
}

/** Top 10: an episode on a tall card with its rank on a small orange cube. */
export function RankCard({ ep, rank }: { ep: Episode; rank: number }) {
  const app = useApp()
  const { t } = app
  const open = () => app.openShow(ep.show, ep)
  return (
    <article className="card card-poster">
      <Cube
        shape="tall"
        label={`${rank}. ${ep.show.title}: ${ep.title}`}
        onOpen={open}
        front={
          <>
            <Thumb id={ep.id} />
            <span className="poster-shade" />
            <span className="rank-badge">{rank}</span>
            <span className="poster-title is-long">{ep.show.title}</span>
          </>
        }
        info={
          <>
            <InfoBack img={<Thumb id={ep.id} />} />
            <span className="info-top">
              <span className="rank-inline">{rank}</span>
              <span className="show-name">{ep.show.title}</span>
            </span>
            <span className="info-title clamp4">{ep.title}</span>
            {ep.guests.length > 0 && (
              <span className="info-text clamp2">
                {t.with} {ep.guests.join(', ')}
              </span>
            )}
            <span className="info-actions">
              <button className="round small round-solid" onClick={() => app.play(ep)} aria-label={t.play} title={t.play}>
                {Icon.play}
              </button>
              <ListButton k={'ep:' + ep.id} />
              <button className="round small push" onClick={open} aria-label={t.moreInfo} title={t.moreInfo}>
                {Icon.down}
              </button>
            </span>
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
      <Cube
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
        info={
          <>
            <InfoBack img={<Img src={a.img} fallback={fullImg(a.img)} alt="" />} />
            <span className="info-top">
              <span className="show-name">{a.topic}</span>
              <span className="info-date">{fmtDate(a.date, lang)}</span>
            </span>
            <span className="info-text clamp3" dir="ltr">
              {a.excerpt}
            </span>
            <span className="info-actions">
              <button className="btn btn-small btn-play" onClick={open}>
                {Icon.read}
                {t.read}
              </button>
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
