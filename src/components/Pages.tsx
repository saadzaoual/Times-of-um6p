import { ALL_EPS, ARTICLES, DIGEST, EP, ORIGINALS, SHOWS, START_HERE, TOP10, fmtDate, fullImg, isCollection, isPodcast, latestPerPodcast, newEpisodes, search, show, TOPICS, topicFromSlug, topicSlug } from '../data/catalog'
import { useApp } from '../store'
import { ArticleCard, EpCard, OriginalCard, PosterCard, RankCard } from './Cards'
import Hero from './Hero'
import { Icon, Img } from './Media'
import { Logo } from './Nav'
import Row from './Row'

function ContinueRow() {
  const app = useApp()
  const eps = Object.entries(app.progress)
    .filter(([id, p]) => EP[id] && p.t > 10 && (!p.d || p.t / p.d < 0.95))
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id]) => EP[id])
  if (!eps.length) return null
  return (
    <Row title={app.t.continueWatching}>
      {eps.map((e) => (
        <EpCard key={e.id} ep={e} />
      ))}
    </Row>
  )
}

function ListRow() {
  const app = useApp()
  if (!app.list.length) return null
  return (
    <Row title={app.t.myList} onTitle={() => app.go('list')}>
      {app.list.map((k) => {
        const [kind, id] = k.split(':')
        if (kind === 'ep' && EP[id]) return <EpCard key={k} ep={EP[id]} />
        if (kind === 'show') return <EpCard key={k} ep={show(id).eps[0]} />
        return null
      })}
    </Row>
  )
}

export function Home() {
  const { t, go } = useApp()
  const whatsUp = [...show('whats-up').eps].reverse()
  const empower = show('empower')
  return (
    <>
      <Hero />
      <div className="rows">
        <ContinueRow />
        <Row title={t.originals}>
          {ORIGINALS.map((o) => (
            <OriginalCard key={o.id} o={o} />
          ))}
        </Row>
        <Row title={t.startHere}>
          {START_HERE.map((id) => (
            <EpCard key={id} ep={EP[id]} />
          ))}
        </Row>
        <Row title={t.top10} variant="tall">
          {TOP10.map((id, i) => (
            <RankCard key={id} ep={EP[id]} rank={i + 1} />
          ))}
        </Row>
        <Row title={t.whatsUp}>
          {whatsUp.map((e) => (
            <EpCard key={e.id} ep={e} showShow={false} />
          ))}
        </Row>
        <ListRow />
        <Row title={t.allShows} variant="tall" onTitle={() => go('shows')}>
          {SHOWS.filter((s) => !isCollection(s) && s.id !== 'whats-up').map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        <Row title={t.nobel}>
          {show('inside-the-square').eps.map((e) => (
            <EpCard key={e.id} ep={e} />
          ))}
        </Row>
        <Row title={t.stories} onTitle={() => go('read')}>
          {ARTICLES.slice(0, 14).map((a) => (
            <ArticleCard key={a.id} a={a} />
          ))}
        </Row>
        <Row title={t.newEpisodes}>
          {newEpisodes().map((e) => (
            <EpCard key={e.id} ep={e} />
          ))}
        </Row>
        <Row title={t.water}>
          {empower.eps.filter((e) => e.s?.startsWith('Water')).map((e) => (
            <EpCard key={e.id} ep={e} />
          ))}
        </Row>
        <Row title={t.latestPodcasts} onTitle={() => go('podcasts')}>
          {latestPerPodcast().map((e) => (
            <EpCard key={e.id} ep={e} />
          ))}
        </Row>
        <Row title={t.cyber}>
          {show('cyberhub').eps.map((e) => (
            <EpCard key={e.id} ep={e} showShow={false} />
          ))}
        </Row>
        <Row title={t.sciencePulse}>
          {ARTICLES.filter((a) => a.series === 'Science Pulse').map((a) => (
            <ArticleCard key={a.id} a={a} />
          ))}
        </Row>
        <Row title={t.archive}>
          {show('archive').eps.map((e) => (
            <EpCard key={e.id} ep={e} showShow={false} />
          ))}
        </Row>
        <Row title={t.specials}>
          {show('specials').eps.map((e) => (
            <EpCard key={e.id} ep={e} showShow={false} />
          ))}
        </Row>
      </div>
    </>
  )
}

function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {children}
    </div>
  )
}

export function Shows() {
  const { t } = useApp()
  const series = SHOWS.filter((s) => !isPodcast(s) && !isCollection(s))
  const cols = SHOWS.filter(isCollection)
  return (
    <div className="page">
      <PageHead title={t.shows} />
      <div className="rows">
        <Row title={t.series} variant="tall">
          {series.map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        <Row title={t.collections} variant="tall">
          {cols.map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        {[...series, ...cols].map((s) => (
          <Row key={s.id} title={s.title}>
            {(s.id === 'whats-up' ? [...s.eps].reverse() : s.eps).map((e) => (
              <EpCard key={s.id + e.id} ep={e} showShow={e.show !== s} />
            ))}
          </Row>
        ))}
      </div>
    </div>
  )
}

export function Podcasts() {
  const { t } = useApp()
  const pods = SHOWS.filter(isPodcast)
  return (
    <div className="page">
      <PageHead title={t.podcasts} />
      <div className="rows">
        <Row title={t.latestPodcasts}>
          {latestPerPodcast().map((e) => (
            <EpCard key={e.id} ep={e} />
          ))}
        </Row>
        <Row title={t.allShows} variant="tall">
          {pods.map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        {pods.map((s) => (
          <Row key={s.id} title={s.title}>
            {s.eps.map((e) => (
              <EpCard key={e.id} ep={e} showShow={false} />
            ))}
          </Row>
        ))}
      </div>
    </div>
  )
}

export function Read() {
  const app = useApp()
  const { t, lang } = app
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
  const lead = ARTICLES[0]
  return (
    <div className="page page-read">
      <section className="read-lead">
        <div className="read-lead-copy">
          <span className="chip-kind">
            {Icon.read}
            {lead.series ?? lead.topic}
          </span>
          <h1 className="read-lead-title" dir="ltr">{lead.cardTitle}</h1>
          <p className="hero-tagline" dir="ltr">{lead.excerpt}</p>
          <div className="hero-actions">
            <button className="btn btn-play" onClick={() => app.openArticle(lead)}>
              {Icon.read}
              {t.read}
            </button>
            <span className="read-date">{fmtDate(lead.date, lang)}</span>
          </div>
        </div>
        <button className="read-lead-media" onClick={() => app.openArticle(lead)} aria-label={lead.cardTitle}>
          <Img src={fullImg(lead.img)} fallback={lead.img} alt="" />
        </button>
      </section>
      <section className="digest">
        <h2>{t.thisWeek}</h2>
        <ul>
          {DIGEST.map((d) => (
            <li key={d.t}>
              <a href="https://um6p.ma/en/news" target="_blank" rel="noreferrer">
                <span className="digest-kind">{d.k}</span>
                <span dir="ltr">{d.t}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div className="rows">
        <Row title={t.latest}>
          {ARTICLES.slice(1, 15).map((a) => (
            <ArticleCard key={a.id} a={a} />
          ))}
        </Row>
        <Row title={t.sciencePulse}>
          {ARTICLES.filter((a) => a.series === 'Science Pulse').map((a) => (
            <ArticleCard key={a.id} a={a} />
          ))}
        </Row>
        {TOPICS.map((tp) => (
          <Row key={tp} title={tp} onTitle={() => app.go('read', topicSlug(tp))}>
            {ARTICLES.filter((a) => a.topic === tp).map((a) => (
              <ArticleCard key={a.id} a={a} />
            ))}
          </Row>
        ))}
      </div>
    </div>
  )
}

export function MyList() {
  const app = useApp()
  const { t } = app
  return (
    <div className="page">
      <PageHead title={t.myList} />
      {app.list.length === 0 ? (
        <div className="empty">
          <p className="empty-title">{t.emptyList}</p>
          <p>{t.emptyListHint}</p>
          <button className="btn btn-play" onClick={() => app.go('shows')}>
            {t.browseShows}
          </button>
        </div>
      ) : (
        <div className="grid">
          {app.list.map((k) => {
            const [kind, id] = k.split(':')
            if (kind === 'show') return <PosterCard key={k} show={show(id)} />
            if (kind === 'ep' && EP[id]) return <EpCard key={k} ep={EP[id]} />
            return null
          })}
        </div>
      )}
    </div>
  )
}

const SUGGEST = ['Water', 'Richard Roberts', 'Cyber', 'Africa', 'Climate', 'Smart cities', 'Amazigh', 'Hydrogen']

export function Search() {
  const app = useApp()
  const { t } = app
  const q = app.searchQ ?? ''
  const r = search(q)
  const none = q.trim() && !r.eps.length && !r.shows.length && !r.articles.length
  return (
    <div className="page page-search">
      {!q.trim() && (
        <div className="suggest">
          <span>{t.tryThese}</span>
          {SUGGEST.map((s) => (
            <button key={s} className="chip" onClick={() => app.setSearchQ(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
      {none && <p className="empty">{t.noResults}</p>}
      {r.shows.length > 0 && (
        <>
          <h2 className="grid-title">{t.resultsShows}</h2>
          <div className="grid grid-poster">
            {r.shows.map((s) => (
              <PosterCard key={s.id} show={s} />
            ))}
          </div>
        </>
      )}
      {r.eps.length > 0 && (
        <>
          <h2 className="grid-title">{t.resultsEps}</h2>
          <div className="grid">
            {r.eps.map((e) => (
              <EpCard key={e.id} ep={e} />
            ))}
          </div>
        </>
      )}
      {r.articles.length > 0 && (
        <>
          <h2 className="grid-title">{t.resultsStories}</h2>
          <div className="grid">
            {r.articles.map((a) => (
              <ArticleCard key={a.id} a={a} />
            ))}
          </div>
        </>
      )}
      {!q.trim() && (
        <>
          <h2 className="grid-title">{t.startHere}</h2>
          <div className="grid">
            {ALL_EPS.filter((e) => START_HERE.includes(e.id)).map((e) => (
              <EpCard key={e.id} ep={e} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function Footer() {
  const { t, go } = useApp()
  return (
    <footer className="footer">
      <div className="footer-cols">
        <div>
          <Logo className="footer-logo" />
          <p className="footer-tag">{t.tagline}</p>
          <p className="footer-note">{t.contentLang}</p>
        </div>
        <nav>
          <button onClick={() => go('shows')}>{t.shows}</button>
          <button onClick={() => go('podcasts')}>{t.podcasts}</button>
          <button onClick={() => go('read')}>{t.read}</button>
          <button onClick={() => go('list')}>{t.myList}</button>
        </nav>
        <nav>
          <a href="https://times-of-um6p.com" target="_blank" rel="noreferrer">{t.about}</a>
          <a href="https://times-of-um6p.com" target="_blank" rel="noreferrer">{t.contribute}</a>
          <a href="https://times-of-um6p.com" target="_blank" rel="noreferrer">{t.contact}</a>
        </nav>
      </div>
      <div className="footer-base">
        <span>© 2026 University Mohammed VI Polytechnic</span>
        <span>Empowering Minds.</span>
      </div>
    </footer>
  )
}

