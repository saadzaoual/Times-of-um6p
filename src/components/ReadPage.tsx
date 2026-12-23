import { useEffect, useRef, useState } from 'react'
import { ARTICLES, fmtDate, fullImg, readPlan, topicFromSlug, topicSlug, videosToWatch, type Article } from '../data/catalog'
import { useApp } from '../store'
import { ArticleCard } from './Cards'
import { VideosToWatch } from './Feature'
import { Icon, Img } from './Media'
import Numeral from './Numeral'
import Row, { MoreTile, Title } from './Row'

/*
  The Read page: every block has its own shape and no story appears twice (readPlan decides
  who gets what). Lead story and headlines, Most read, Science Pulse, Topics, Recognition,
  then the way back to Watch.
*/
const PLAN = readPlan()
const VIDEOS = videosToWatch()

const Pic = ({ a }: { a: Article }) => <Img src={a.img} fallback={fullImg(a.img)} alt="" />

function Lead() {
  const app = useApp()
  const { t, lang } = app
  const a = PLAN.lead
  return (
    <section className="read-lead">
      <div className="read-lead-copy">
        <span className="chip-kind">
          {Icon.read}
          {a.series ?? a.topic}
        </span>
        <h1 className="read-lead-title">{a.cardTitle}</h1>
        <p className="hero-tagline">{a.excerpt}</p>
        <div className="hero-actions">
          <button className="btn btn-play" onClick={() => app.openArticle(a)}>
            {Icon.read}
            {t.read}
          </button>
          <span className="read-date">{fmtDate(a.date, lang)}</span>
        </div>
      </div>
      <button className="read-lead-media" onClick={() => app.openArticle(a)} aria-label={a.cardTitle}>
        <Pic a={a} />
      </button>
      <aside className="headlines">
        <h2>{t.moreHeadlines}</h2>
        <ul>
          {PLAN.headlines.map((h) => (
            <li key={h.id}>
              <button onClick={() => app.openArticle(h)}>
                <span className="kicker">{h.topic}</span>
                <span className="headline">{h.cardTitle}</span>
                <time>{fmtDate(h.date, lang)}</time>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  )
}

function MostRead() {
  const app = useApp()
  const { t, lang } = app
  return (
    <section className="row">
      <div className="row-head">
        <Title title={t.mostRead} />
      </div>
      <ol className="mostread">
        {PLAN.mostRead.map((a, i) => (
          <li key={a.id}>
            <button onClick={() => app.openArticle(a)}>
              <Numeral rank={i + 1} />
              <span>
                <span className="kicker">{a.topic}</span>
                <span className="headline clamp3">{a.cardTitle}</span>
                <time>{fmtDate(a.date, lang)}</time>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Science Pulse is a series, so it gets a band in its own blue: newest large, four beside it, the rest on demand. */
function PulseBand() {
  const app = useApp()
  const { t, lang } = app
  const [all, setAll] = useState(false)
  const [lead, ...others] = PLAN.pulse
  const card = (a: Article) => (
    <button key={a.id} className="pulse-item" onClick={() => app.openArticle(a)}>
      <span className="pulse-pic">
        <Pic a={a} />
      </span>
      <time>{fmtDate(a.date, lang)}</time>
      <span className="headline clamp2">{a.cardTitle}</span>
    </button>
  )
  return (
    <section className="row">
      <div className="pulse theme-dark">
        <div className="pulse-head">
          <h2>{t.sciencePulse}</h2>
          <p>{t.storyCount(ARTICLES.filter((a) => a.series === 'Science Pulse').length)}</p>
        </div>
        <div className="pulse-grid">
          <button className="pulse-lead" onClick={() => app.openArticle(lead)}>
            <span className="pulse-pic">
              <Pic a={lead} />
            </span>
            <time>{fmtDate(lead.date, lang)}</time>
            <span className="pulse-title">{lead.cardTitle}</span>
            <span className="feature-cta">
              {t.readStory}
              {Icon.chevron}
            </span>
          </button>
          <div className="pulse-side">{others.slice(0, 4).map(card)}</div>
        </div>
        {all && <div className="pulse-more">{others.slice(4).map(card)}</div>}
        {others.length > 4 && (
          <button className="btn btn-small btn-ghost" onClick={() => setAll(!all)} aria-expanded={all}>
            {all ? t.showFewer : t.showAll}
          </button>
        )}
      </div>
    </section>
  )
}

/** Four topics as a mosaic. A tile opens all of that topic's stories in a row right below. */
function Topics() {
  const app = useApp()
  const { t } = app
  const [open, setOpen] = useState<string | null>(null)
  const below = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (open) below.current!.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [open])
  const shown = PLAN.topics.find((x) => x.topic === open)
  return (
    <>
      <section className="row">
        <div className="row-head">
          <Title title={t.topics} />
        </div>
        <div className="mosaic">
          {PLAN.topics.map(({ topic, all, picks }) => (
            <div key={topic} className={`mosaic-tile theme-dark ${open === topic ? 'is-open' : ''}`}>
              <Pic a={picks[0]} />
              <div className="mosaic-copy">
                <button className="mosaic-open" onClick={() => setOpen(open === topic ? null : topic)} aria-expanded={open === topic}>
                  <b>{topic}</b>
                  <span>
                    {t.storyCount(all.length)}
                    <i>{Icon.chevron}</i>
                  </span>
                </button>
                <ul>
                  {picks.map((a) => (
                    <li key={a.id}>
                      <button onClick={() => app.openArticle(a)}>{a.cardTitle}</button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="mosaic-row" ref={below}>
        {shown && (
          <Row key={shown.topic} title={shown.topic} onTitle={() => app.go('read', topicSlug(shown.topic))}>
            {shown.all.map((a) => (
              <ArticleCard key={a.id} a={a} />
            ))}
          </Row>
        )}
      </div>
    </>
  )
}

/** Recognition: a wall of glass cards in the light of the newest honour's picture. Covers are square, so they show whole. */
function HonoursWall() {
  const app = useApp()
  const { t, lang } = app
  const [all, setAll] = useState(false)
  const shown = all || PLAN.honours.length <= 6 ? PLAN.honours : PLAN.honours.slice(0, 5)
  const rest = PLAN.honours.length - shown.length
  return (
    <section className="row">
      <div className="row-head">
        <Title title="Recognition" onTitle={() => app.go('read', topicSlug('Recognition'))} />
      </div>
      <div className="wall theme-dark">
        <div className="wall-light" aria-hidden="true">
          <Pic a={PLAN.honours[0]} />
        </div>
        {shown.map((a, i) => (
          <button key={a.id} className={`honour ${i ? '' : 'is-first'}`} onClick={() => app.openArticle(a)}>
            <span className="honour-pic">
              <Pic a={a} />
            </span>
            <span className="honour-copy">
              <span className="honour-title">{a.cardTitle}</span>
              <span className="honour-foot">
                <time>{fmtDate(a.date, lang)}</time>
                <i>{Icon.chevron}</i>
              </span>
            </span>
          </button>
        ))}
        {rest > 0 && <MoreTile n={rest} label={t.moreHonours} onClick={() => setAll(true)} />}
      </div>
    </section>
  )
}

export default function Read() {
  const app = useApp()
  const { t } = app
  const current = topicFromSlug(app.topic)
  if (current) {
    const items = ARTICLES.filter((a) => a.topic === current)
    return (
      <div className="page">
        <div className="page-head">
          <span className="chip-kind">
            {Icon.read}
            {t.storyCount(items.length)}
          </span>
          <h1>{current}</h1>
        </div>
        <div className="grid">
          {items.map((a) => (
            <ArticleCard key={a.id} a={a} />
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className="page page-read">
      <Lead />
      <div className="rows">
        <MostRead />
        <PulseBand />
        <Topics />
        <HonoursWall />
        {/* whatever is recent and not above: with today's stories, nothing */}
        {PLAN.latest.length > 0 && (
          <Row title={t.latest}>
            {PLAN.latest.map((a) => (
              <ArticleCard key={a.id} a={a} />
            ))}
          </Row>
        )}
        <VideosToWatch eps={VIDEOS} />
      </div>
    </div>
  )
}
