import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { brandOf, fmtDate, fullImg, isNew, type Article, type Episode, type Original, type Show } from '../data/catalog'
import { useApp } from '../store'
import { Icon, Img, LIGHT_STOPS, RIBBON_STOPS, Thumb } from './Media'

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

/** A programme's official logo, or its name set in heavy Poppins when it has none.
    White for pictures and dark backgrounds; `ink` when it sits directly on the light page. */
export function ShowMark({ show, className = '', ink = false }: { show: Show; className?: string; ink?: boolean }) {
  const b = brandOf(show)
  if (b) return <img className={`show-logo ${className}`} src={ink ? b.logoInk : b.logo} alt={show.title} draggable={false} />
  return <span className={`show-wordmark ${className} ${show.title.length > 14 ? 'is-long' : ''} ${ink ? 'is-ink' : ''}`}>{show.title}</span>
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
    <button className="round small push" onClick={onOpen} aria-label={t.discover} title={t.discover}>
      {Icon.chevron}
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

/** What a 2:3 poster shows: key visual or thumbnail, shade, programme mark. */
export function PosterFront({ show, thumbId }: { show: Show; thumbId: string }) {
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

/** The five numerals of the Top 5, drawn from Playfair Display Bold (open licence), 1000 units to the em.
    They are drawings, like the logos: the only font the site loads is Poppins. */
const NUMERALS = [
  'M282 -528V-97Q282 -53 298 -37Q315 -21 354 -21V0Q334 -1 296 -2Q257 -4 216 -4Q165 -4 118 -2Q70 -1 44 0V-21Q89 -21 114 -38Q138 -54 138 -103V-347Q138 -395 130 -418Q122 -441 100 -448Q78 -455 40 -455V-477Q126 -479 182 -490Q239 -501 282 -528Z',
  'M275 -531Q352 -531 397 -498Q442 -465 442 -404Q442 -365 422 -333Q403 -301 371 -272Q339 -244 302 -219Q266 -194 232 -170Q198 -145 174 -119H390Q431 -119 442 -129Q453 -139 457 -164H478Q478 -97 479 -60Q480 -23 482 5Q473 3 449 2Q425 1 394 0Q363 0 333 0H42V-19Q70 -49 111 -85Q152 -121 192 -165Q231 -209 258 -260Q285 -312 285 -371Q285 -425 261 -449Q237 -473 192 -473Q149 -473 116 -454Q84 -434 58 -396L41 -406Q61 -440 92 -468Q122 -497 167 -514Q212 -531 275 -531Z',
  'M246 -531Q295 -531 334 -518Q373 -504 395 -478Q417 -453 417 -416Q417 -378 392 -345Q368 -312 322 -288Q277 -263 214 -251Q282 -254 336 -237Q390 -220 422 -186Q453 -151 453 -99Q453 -53 428 -14Q404 25 361 56Q318 86 264 108Q209 129 149 140Q89 151 29 151V131Q76 130 124 114Q173 99 214 70Q254 42 279 0Q304 -43 304 -98Q304 -157 276 -195Q248 -233 199 -237Q184 -230 172 -226Q160 -221 148 -221Q139 -221 134 -224Q129 -227 129 -235Q129 -247 139 -252Q149 -257 161 -257Q169 -257 178 -256Q186 -254 196 -253Q239 -283 256 -318Q273 -352 273 -387Q273 -432 250 -454Q226 -475 184 -475Q145 -475 111 -456Q77 -436 54 -397L36 -406Q54 -439 81 -468Q108 -496 148 -514Q188 -531 246 -531Z',
  'M381 -531 385 -505 73 -105 87 -139H405Q446 -139 457 -149Q468 -159 472 -184H493Q493 -124 494 -90Q495 -57 497 -31Q490 -33 471 -34Q452 -34 426 -35Q400 -36 374 -36Q347 -36 324 -36H8V-57ZM397 -531V141H281V-390L381 -531Z',
  'M385 -555Q385 -489 386 -452Q387 -416 389 -387Q381 -389 358 -390Q336 -391 307 -392Q278 -392 250 -392H96L80 -221Q104 -238 142 -250Q179 -261 231 -261Q298 -261 341 -240Q384 -219 405 -183Q426 -147 426 -103Q426 -45 392 1Q357 47 299 80Q241 113 171 130Q101 148 30 148V130Q76 130 120 115Q165 100 200 71Q235 42 256 0Q277 -42 277 -97Q277 -159 248 -193Q219 -227 162 -227Q133 -227 112 -220Q92 -212 72 -198L58 -207L90 -520Q101 -518 116 -517Q130 -516 144 -516H309Q338 -516 350 -525Q361 -534 364 -555Z',
]

/** A numeral bent from a glass tube that carries the ribbon gradient. The gradient starts outside the
    figure, so its darkest red never falls on the thin line, where it would vanish on black.
    A spark runs round it when it comes into view, one numeral after the other. */
function Numeral({ rank }: { rank: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLit(e.isIntersecting), { threshold: 0.6 })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  const d = NUMERALS[rank - 1]
  const at = { gradientUnits: 'userSpaceOnUse' as const }
  return (
    <svg ref={ref} className={`rank-num ${lit ? 'is-lit' : ''}`} viewBox="0 -570 540 730" style={{ '--wait': `${rank * 0.16}s` } as CSSProperties} aria-hidden="true">
      <defs>
        <linearGradient id={`rank-ribbon-${rank}`} {...at} x1="-178" y1="-613" x2="598" y2="-251">
          {RIBBON_STOPS}
        </linearGradient>
        <linearGradient id={`rank-light-${rank}`} {...at} x1="20" y1="-540" x2="440" y2="60">
          {LIGHT_STOPS}
        </linearGradient>
      </defs>
      <path className="tube tube-body" d={d} stroke={`url(#rank-ribbon-${rank})`} />
      <path className="tube tube-light" d={d} stroke={`url(#rank-light-${rank})`} />
      <path className="tube tube-spark" d={d} pathLength={1} />
    </svg>
  )
}

/** Top 5, places 2 to 5: a large outlined numeral behind a 2:3 poster. */
export function RankCard({ ep, rank }: { ep: Episode; rank: number }) {
  const app = useApp()
  const open = () => app.openShow(ep.show, ep)
  return (
    <article className="card card-rank">
      <Numeral rank={rank} />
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

/** Top 5, first place: a taller card in a ribbon frame, with its title and Play always in view. */
export function RankLeadCard({ ep }: { ep: Episode }) {
  const app = useApp()
  const { t } = app
  const b = brandOf(ep.show)
  return (
    <article className="card card-rank is-lead">
      <Numeral rank={1} />
      <div className="tile theme-dark">
        <button className="tile-media" onClick={() => app.openShow(ep.show, ep)} aria-label={`1. ${ep.show.title}: ${ep.title}`}>
          {b ? <img className="tile-art" src={b.poster} alt="" loading="lazy" draggable={false} /> : <Thumb id={ep.id} />}
          <span className="poster-shade" />
        </button>
        <div className="lead-copy">
          <ShowMark show={ep.show} />
          <p className="clamp2">{ep.title}</p>
          <div className="lead-actions">
            <button className="btn btn-small btn-play" onClick={() => app.play(ep)}>
              {Icon.play}
              {t.play}
            </button>
            <ListButton k={'ep:' + ep.id} />
          </div>
        </div>
      </div>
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
