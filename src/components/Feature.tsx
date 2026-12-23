import { useState, type ReactNode } from 'react'
import { fmtDate, type Article, type Episode } from '../data/catalog'
import { useApp } from '../store'
import { Icon, Img, Thumb } from './Media'
import { Title } from './Row'

type Item = { key: string; kicker: string; date?: string; title: string; pic: ReactNode; open: () => void }

/**
 * One large item, four small ones beside it. Pointing at a small one previews it in the large
 * frame; leaving the block brings the first one back. Stories to read on Watch and Videos to
 * watch on Read share it, so each side leads to the other in the same way.
 */
function Feature({ title, onTitle, items, cta, more, onMore, video }: { title: string; onTitle: () => void; items: Item[]; cta: string; more: string; onMore: () => void; video?: boolean }) {
  // the previous picture stays underneath while the new one fades in
  const [[cur, prev], setShown] = useState([0, 0])
  const show = (i: number) => setShown(([c, p]) => (c === i ? [c, p] : [i, c]))
  const it = items[cur]
  const play = video && <span className="round round-solid feature-play">{Icon.play}</span>
  return (
    <section className="row">
      <div className="row-head">
        <Title title={title} onTitle={onTitle} />
      </div>
      <div className="feature" onPointerLeave={() => show(0)}>
        <button className="feature-lead" onClick={it.open}>
          <span className="feature-frame">
            {items.map(
              (x, i) =>
                (i === cur || i === prev) && (
                  <span key={x.key} className={`feature-pic ${i === cur ? 'is-on' : ''}`}>
                    {x.pic}
                  </span>
                ),
            )}
            {play}
          </span>
          <span className="feature-copy" key={it.key}>
            <span className="kicker">
              {it.kicker}
              {it.date && <time>{it.date}</time>}
            </span>
            <span className="feature-title clamp2">{it.title}</span>
            <span className="feature-cta">
              {cta}
              {Icon.chevron}
            </span>
          </span>
        </button>
        <div className="feature-side">
          <ul>
            {items.slice(1).map((x, i) => (
              <li key={x.key}>
                <button
                  className={`feature-item ${cur === i + 1 ? 'is-on' : ''}`}
                  onClick={x.open}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && show(i + 1)}
                  onFocus={(e) => e.currentTarget.matches(':focus-visible') && show(i + 1)}
                >
                  <span className="feature-thumb">
                    {x.pic}
                    {play}
                  </span>
                  <span className="feature-text">
                    <span className="kicker">{x.kicker}</span>
                    <span className="feature-name clamp2">{x.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button className="btn btn-small btn-ghost" onClick={onMore}>
            {more}
          </button>
        </div>
      </div>
    </section>
  )
}

export function StoriesToRead({ articles }: { articles: Article[] }) {
  const app = useApp()
  const { t, lang } = app
  const toRead = () => app.go('read')
  return (
    <Feature
      title={t.stories}
      onTitle={toRead}
      cta={t.readStory}
      more={t.allStories}
      onMore={toRead}
      items={articles.map((a) => ({
        key: String(a.id),
        kicker: a.topic,
        date: fmtDate(a.date, lang),
        title: a.cardTitle,
        pic: <Img src={a.img} alt="" />,
        open: () => app.openArticle(a),
      }))}
    />
  )
}

/** Playing one of these moves to Watch first, so closing the player leaves the reader among the videos. */
export function VideosToWatch({ eps }: { eps: Episode[] }) {
  const app = useApp()
  const { t } = app
  return (
    <Feature
      video
      title={t.videos}
      onTitle={() => app.go('home')}
      cta={t.watchEpisode}
      more={t.allEpisodes}
      onMore={() => app.go('shows')}
      items={eps.map((e) => ({
        key: e.id,
        kicker: e.show.title,
        title: e.title,
        pic: <Thumb id={e.id} />,
        open: () => {
          app.go('home')
          app.play(e)
        },
      }))}
    />
  )
}
